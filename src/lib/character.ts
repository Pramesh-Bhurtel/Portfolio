import { frameBoxes } from "./frameBoxes";
import { FRAME_COUNT, FrameEngine, stageFor, type Stage } from "./frameEngine";
import type { FromWorker, ToWorker } from "./frameWorker";

/** The scroll-driven character. Runs in a worker where the browser allows it, on the page otherwise. */
export class Character {
  cursor = 0;
  private canvas = document.createElement("canvas");
  private stage: Stage;
  private worker: Worker | null = null;
  private engine: FrameEngine | null = null;
  private progress = 0;
  private sent = [-1, 0];
  private state: FrameEngine["debug"] | null = null;
  private watching = false;

  constructor(host: HTMLElement) {
    this.stage = stageFor(host.clientWidth || innerWidth, innerHeight, devicePixelRatio || 1);
    this.canvas.className = "stage";
    this.canvas.style.height = `${this.stage.cssHeight}px`;
    host.appendChild(this.canvas);
    (this.canvas as HTMLCanvasElement & { engine?: Character }).engine = this;
    if (typeof Worker === "function" && typeof OffscreenCanvas === "function" && "transferControlToOffscreen" in this.canvas) {
      this.worker = new Worker(new URL("./frameWorker.ts", import.meta.url), { type: "module" });
    }
  }

  load(onProgress: (p: number) => void, at = 0): Promise<void> {
    if (!this.worker) {
      this.engine = new FrameEngine(this.canvas, this.stage);
      return this.engine.load(onProgress, at);
    }
    return new Promise((resolve, reject) => {
      const w = this.worker!;
      w.onmessage = ({ data }: MessageEvent<FromWorker>) => {
        if (data.type === "progress") onProgress(data.value);
        else if (data.type === "state") this.state = data.value;
        else if (data.type === "loaded") resolve();
        else reject(new Error("frames"));
      };
      w.onerror = () => reject(new Error("worker"));
      const canvas = this.canvas.transferControlToOffscreen();
      w.postMessage({ type: "start", canvas, stage: this.stage, at } satisfies ToWorker, [canvas]);
    });
  }

  tick(progress: number, dt: number) {
    this.progress = progress;
    if (this.engine) {
      this.engine.cursor = this.cursor;
      this.engine.tick(progress, dt);
    } else if (progress !== this.sent[0] || this.cursor !== this.sent[1]) {
      this.sent = [progress, this.cursor];
      this.worker?.postMessage({ type: "move", progress, cursor: this.cursor } satisfies ToWorker);
    }
  }

  resize(width: number) {
    const next = stageFor(width, innerHeight, devicePixelRatio || 1, this.stage.set);
    // A phone's address bar changes the height all the time; the upright stage does not care.
    if (JSON.stringify(next) === JSON.stringify(this.stage)) return;
    this.stage = next;
    this.canvas.style.height = `${this.stage.cssHeight}px`;
    this.engine?.resize(this.stage);
    this.worker?.postMessage({ type: "resize", stage: this.stage } satisfies ToWorker);
  }

  /** Is the character behind this part of the screen? Lets glass skip blurring empty space. */
  behind(left: number, right: number) {
    const { rect } = this.stage;
    if (rect.stacked) return false;
    const box = frameBoxes[Math.round(this.progress * (FRAME_COUNT - 1))];
    const pad = 40;
    return right > rect.x + (box[0] / 640) * rect.w - pad && left < rect.x + (box[2] / 640) * rect.w + pad;
  }

  /** For tests: asking once makes the worker report every drawn frame. */
  get debug() {
    if (this.engine) return { ...this.engine.debug, thread: "page" };
    if (!this.watching) {
      this.watching = true;
      this.worker?.postMessage({ type: "watch" } satisfies ToWorker);
    }
    return { ...this.state!, thread: "worker" };
  }

  destroy() {
    this.worker?.terminate();
    this.engine?.destroy();
    this.canvas.remove();
  }
}

/** The one on the page, for sections that need to know where it stands. */
export const current: { character: Character | null } = { character: null };
