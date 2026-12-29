import { frameBoxes } from "./frameBoxes";
import { createRenderer, type StageRenderer, type View } from "./stageRenderer";

export const FRAME_COUNT = 240;
const AHEAD = 28; // decoded frames kept in the travelling direction
const BEHIND = 12;
const READY_ON_GPU = 3; // coming frames uploaded before they are needed
export const FRAME_VERSION = 1; // frames are cached for a year: raise this when they change
const MAX_DECODES = 5;
export const OPENING = 12; // frames after the opening pose that the loader waits for
const SPREAD = 20; // it also waits for every 20th frame
const SKETCH_EVERY = 4; // every 4th frame also stays in memory at half size, see show()

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export type Rect = { x: number; y: number; w: number; h: number; stacked: boolean };

/** Desktop: frame fills the height, centred. Portrait: whole 16:9 frame near the top. */
export function stageRect(vw: number, vh: number): Rect {
  if (vw / vh < 1.05) return { x: 0, y: 64, w: vw, h: (vw * 9) / 16, stacked: true };
  const w = (vh * 16) / 9;
  return { x: (vw - w) / 2, y: 0, w, h: vh, stacked: false };
}

/** Picks the frame size and the canvas size for a screen. Needs no DOM, so it works in a worker too. */
export type Stage = { set: 1280 | 1920; rect: Rect; view: View; cssHeight: number };
export function stageFor(vw: number, vh: number, dpr: number, set?: 1280 | 1920): Stage {
  const rect = stageRect(vw, vh);
  // One size per screen, decided once, so sharpness never changes mid-scroll.
  const size = set ?? (rect.w * Math.min(dpr, 3) > 1340 ? 1920 : 1280);
  // In portrait the character only uses the top of the screen, so the canvas ends there too.
  const cssHeight = rect.stacked ? Math.ceil(rect.y + rect.h) : vh;
  // Never rasterise beyond the source resolution: it only costs fill rate.
  const k = clamp(size / rect.w, 1, Math.max(1, dpr));
  const view = { width: Math.round(vw * k), height: Math.round(cssHeight * k), x: rect.x * k, y: rect.y * k, w: rect.w * k, h: rect.h * k };
  return { set: size, rect, view, cssHeight };
}

export class FrameEngine {
  private blobs: Blob[] = [];
  private ready = new Map<number, ImageBitmap>();
  private sketches = new Map<number, ImageBitmap>();
  private pending = new Set<number>();
  private failed = new Map<number, number>();
  private renderer: StageRenderer | null = null;
  private motion: ImageBitmap | null = null;
  private rect: Rect = { x: 0, y: 0, w: 0, h: 0, stacked: false };
  private view: View = { width: 0, height: 0, x: 0, y: 0, w: 0, h: 0 };
  private dir = 1;
  private drawn = -1;
  private dirty = true;
  private abort = new AbortController();
  private dead = false;
  private set: 1280 | 1920;
  private cursorEased = 0;
  position = 0;
  cursor = 0;
  draws = 0;
  /** The frame on screen. Equals position except for moments during very fast travel. */
  shown = 0;
  private speed = 0; // frames per second

  constructor(private canvas: HTMLCanvasElement | OffscreenCanvas, stage: Stage) {
    this.set = stage.set;
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
    this.resize(stage);
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.renderer = null;
  };
  private onRestored = () => {
    if (this.dead) return;
    this.renderer = createRenderer(this.canvas, this.set, this.motion);
    this.dirty = true;
  };

  /** Resolves as soon as the page can open: the frames around the opening pose, plus a thin
   *  spread over the whole sequence so there is something to show wherever the visitor goes.
   *  The other frames follow in the background. at: 0..1, where the page will open. */
  async load(onProgress: (p: number) => void, at = 0) {
    const start = Math.round(clamp(at, 0, 1) * (FRAME_COUNT - 1));
    const first: number[] = [];
    for (let i = Math.max(0, start - 2); i <= Math.min(FRAME_COUNT - 1, start + OPENING); i++) first.push(i);
    const queue = [...first];
    for (let i = 0; i < FRAME_COUNT; i += SPREAD) if (!first.includes(i)) queue.push(i);
    const total = queue.length + 1;
    let done = 0;
    const step = () => onProgress(++done / total);
    // Without the motion data the plain crossfade still works, so it may fail quietly.
    const motion = this.fetchBlob("/frames/motion.png")
      .then((b) => createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" }))
      .catch(() => null)
      .finally(step);
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
        this.blobs[i] = await this.fetchBlob(this.path(i));
        step();
      }
    }));
    this.motion = await motion;
    if (this.dead) return;
    this.renderer = createRenderer(this.canvas, this.set, this.motion);
    this.position = start;
    await Promise.all([start, start + 1, start + 2].map((i) => this.decode(i)));
    this.draw();
    void this.rest();
  }

  private path = (i: number) => `/frames/${this.set}/${String(i).padStart(4, "0")}.webp`;

  /** Everything the opening did not wait for: the frames on screen right now, then every 4th, then whatever is closest. */
  private async rest() {
    const left = new Set<number>();
    for (let i = 0; i < FRAME_COUNT; i++) {
      if (!this.blobs[i]) left.add(i);
      else if (i % SKETCH_EVERY === 0) await this.sketch(i);
    }
    const pick = () => {
      let best = -1, cost = Infinity;
      for (const i of left) {
        const away = Math.abs(i - this.position);
        const c = away <= 2 ? away - FRAME_COUNT : away + (i % SKETCH_EVERY ? FRAME_COUNT : 0);
        if (c < cost) [best, cost] = [i, c];
      }
      left.delete(best);
      return best;
    };
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (left.size && !this.dead) {
        const i = pick();
        try {
          this.blobs[i] = await this.fetchBlob(this.path(i));
          if (i % SKETCH_EVERY === 0) await this.sketch(i);
          if (!this.dead) this.fill();
        } catch { /* a frame that never arrives is stepped over by its neighbours */ }
      }
    }));
  }

  /** Half-size copy of a frame. A click can cross the whole page faster than frames decode;
   *  with these there is always one close by, so the character never falls behind. */
  private async sketch(i: number) {
    try {
      const bmp = await this.crop(i, 0.5);
      if (this.dead) bmp.close();
      else this.sketches.set(i, bmp);
    } catch { /* one missing sketch only makes the step to the next one larger */ }
  }

  private crop(i: number, scale = 1) {
    const k = this.set / 640;
    const [x0, y0, x1, y1] = frameBoxes[i];
    const w = (x1 - x0) * k, h = (y1 - y0) * k;
    return createImageBitmap(this.blobs[i], x0 * k, y0 * k, w, h, {
      premultiplyAlpha: "premultiply", colorSpaceConversion: "none",
      ...(scale < 1 && { resizeWidth: Math.round(w * scale), resizeHeight: Math.round(h * scale), resizeQuality: "medium" as const }),
    });
  }

  private async fetchBlob(path: string): Promise<Blob> {
    const url = `${path}?v=${FRAME_VERSION}`;
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await fetch(url, { signal: this.abort.signal });
        if (!res.ok) throw new Error(`${url}: ${res.status}`);
        return await res.blob();
      } catch (e) {
        if (this.dead || attempt >= 4) throw e;
        await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
      }
    }
  }

  private async decode(i: number) {
    if (this.ready.has(i) || this.pending.has(i) || !this.blobs[i]) return;
    if ((this.failed.get(i) ?? 0) > 3) return;
    this.pending.add(i);
    try {
      const bmp = await this.crop(i);
      if (this.dead) bmp.close();
      else this.ready.set(i, bmp);
    } catch {
      this.failed.set(i, (this.failed.get(i) ?? 0) + 1);
    } finally {
      this.pending.delete(i);
      if (this.renderer) this.fill(); // start the next one now, not at the next screen refresh
    }
  }

  private window() {
    const at = Math.floor(this.position);
    const lo = Math.max(0, at - (this.dir > 0 ? BEHIND : AHEAD));
    const hi = Math.min(FRAME_COUNT - 1, at + 1 + (this.dir > 0 ? AHEAD : BEHIND));
    return { at, lo, hi };
  }

  /** Nearest first, travelling direction before the other one. When frames pass faster than
   *  they decode, aim a little ahead and take every 2nd or 3rd: those can still arrive in time. */
  private fill() {
    if (this.dead) return;
    const { at, lo, hi } = this.window();
    const fast = Math.abs(this.speed);
    if (fast > 45) {
      const stride = fast > 90 ? 3 : 2;
      const from = Math.round((at + this.speed * 0.06) / stride) * stride;
      for (let i = from; i >= lo && i <= hi && this.pending.size < MAX_DECODES; i += stride * this.dir) void this.decode(i);
      return;
    }
    for (let k = 0; k <= AHEAD + 1 && this.pending.size < MAX_DECODES; k++) {
      for (const i of [at + k * this.dir, at + 1 + k * this.dir, at - k * this.dir]) {
        if (i >= lo && i <= hi && this.pending.size < MAX_DECODES) void this.decode(i);
      }
    }
  }

  private schedule() {
    const { at, lo, hi } = this.window();
    for (const [i, bmp] of this.ready) {
      if (i < lo - 4 || i > hi + 4) {
        bmp.close();
        this.ready.delete(i);
      }
    }
    this.fill();
    // One upload per refresh keeps each refresh short.
    for (let k = 1; k <= READY_ON_GPU; k++) {
      const i = this.dir > 0 ? at + 1 + k : at - k;
      if (i >= 0 && i < FRAME_COUNT && this.renderer?.prepare(i, this.position, this.ready.get(i))) break;
    }
  }

  resize({ rect, view }: Stage) {
    this.rect = rect;
    this.view = view;
    if (this.canvas.width !== view.width || this.canvas.height !== view.height) {
      this.canvas.width = view.width;
      this.canvas.height = view.height;
    }
    this.dirty = true;
    if (this.renderer) this.draw();
  }

  /** progress: 0..1 of the whole page. Returns true while there is still something to show.
   *  The scroll is already smooth, so the character takes its position as it is: any easing
   *  added here would only make it trail everything else on the page. */
  tick(progress: number, dt: number) {
    const last = FRAME_COUNT - 1;
    this.cursorEased += (this.cursor - this.cursorEased) * (1 - Math.exp(-dt * 5));
    const to = clamp(progress * last + this.cursorEased, 0, last);
    if (dt > 0.002) this.speed += ((to - this.position) / dt - this.speed) * 0.4;
    if (Math.abs(to - this.position) > 0.0005) this.dir = to > this.position ? 1 : -1;
    this.position = to;
    if (this.dirty || Math.abs(this.position - this.shown) > 0.002) this.draw();
    this.schedule();
    return this.dirty || Math.abs(this.position - this.shown) > 0.002 || Math.abs(this.speed) > 1 || Math.abs(this.cursor - this.cursorEased) > 0.001;
  }

  private has = (i: number) => this.ready.has(i) || !!this.renderer?.holds(i);

  private draw() {
    const a = Math.floor(this.position);
    const f = this.position - a > 0.001 ? this.position - a : 0;
    if (this.has(a) && (!f || this.has(a + 1))) {
      this.paint(a, f, (i) => this.ready.get(i));
      return;
    }
    // Not decoded yet: the closest frame there is, never one that would step backwards.
    let best = this.shown;
    let gap = this.dirty ? Infinity : Math.abs(best - this.position);
    const consider = (i: number) => {
      const d = Math.abs(i - this.position);
      if (d < gap - 0.01 && (this.dirty || (i - this.shown) * this.dir > 0)) {
        best = i;
        gap = d;
      }
    };
    for (const i of this.ready.keys()) consider(i);
    for (const i of this.sketches.keys()) consider(i);
    if (Number.isInteger(best) && (best !== this.shown || this.dirty)) this.paint(best, 0, (i) => this.ready.get(i) ?? this.sketches.get(i));
  }

  private paint(a: number, f: number, get: (i: number) => ImageBitmap | undefined) {
    const { rect } = this;
    const at = a + f;
    // Soften the video's own crop only where that edge is inside the screen.
    // Shoes enter the picture near frame 205; from there nothing is cropped.
    const fades = {
      side: rect.x > 1 ? 1 : 0,
      top: rect.stacked ? clamp((62 - at) / 14, 0, 1) : 0,
      bottom: rect.stacked ? clamp((214 - at) / 12, 0, 1) : 0,
    };
    if (!this.renderer?.draw(a, f, this.view, fades, get)) return; // keep what is on screen
    this.draws++;
    this.drawn = this.shown = at;
    this.dirty = false;
  }

  get debug() {
    return { set: this.set, ready: this.ready.size, position: this.position, drawn: this.drawn, shown: this.shown, sketches: this.sketches.size, draws: this.draws, renderer: this.renderer?.name ?? "none", canvas: [this.canvas.width, this.canvas.height] };
  }

  destroy() {
    this.dead = true;
    this.abort.abort();
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
    this.renderer?.destroy();
    for (const b of this.ready.values()) b.close();
    for (const b of this.sketches.values()) b.close();
    this.ready.clear();
    this.sketches.clear();
    this.motion?.close();
  }
}
