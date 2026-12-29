import { frameBoxes } from "./frameBoxes";

export type View = { width: number; height: number; x: number; y: number; w: number; h: number };
export type Fades = { side: number; top: number; bottom: number };
export type FrameSource = (i: number) => ImageBitmap | undefined;

export interface StageRenderer {
  readonly name: string;
  /** Copy a coming frame to the GPU ahead of time. Returns true if it did any work. */
  prepare(i: number, near: number, bmp: ImageBitmap | undefined): boolean;
  /** Is this frame on the GPU at full size? */
  holds(i: number): boolean;
  /** Draw position a + t. Returns false (and leaves the screen alone) if a frame is missing. */
  draw(a: number, t: number, view: View, fades: Fades, get: FrameSource): boolean;
  destroy(): void;
}

// motion.png holds, for every pair of neighbouring frames, how far each part of the
// picture moves (96 x 54 vectors per pair, half-pixel steps at 1280 wide).
const COLS = 16, ROWS = 15, GW = 96, GH = 54;
const POOL = 8; // full-size textures kept on the GPU, whatever the scroll position

const vertex = `#version 300 es
in vec2 p; uniform vec2 uView; uniform vec4 uRect; uniform vec4 uArea; out vec2 uv;
void main(){
  uv = mix(uArea.xy, uArea.zw, p);
  vec2 px = uRect.xy + uv * uRect.zw;
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`;

// Between two frames each one is moved along the motion towards the other before they
// are mixed, so limbs and hair travel instead of showing twice. At t = 0 this is
// exactly the original frame.
const fragment = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D uA; uniform sampler2D uB; uniform sampler2D uMotion;
uniform vec4 uBoxA; uniform vec4 uBoxB; uniform vec2 uPool; uniform vec2 uSizeA; uniform vec2 uSizeB;
uniform float uT; uniform float uPair; uniform vec3 uFade;
vec4 pick(sampler2D s, vec4 box, vec2 size, vec2 q){
  q = clamp(q, 0.0, 1.0);
  if (q.x < box.x || q.y < box.y || q.x > box.z || q.y > box.w) return vec4(0.0);
  return texture(s, clamp((q - box.xy) / (box.zw - box.xy) * size, vec2(0.5), size - 0.5) / uPool);
}
float soft(float d){ // same three-stop curve on every edge
  return d < 0.4 ? mix(1.0, 0.55, d / 0.4) : mix(0.55, 0.0, min((d - 0.4) / 0.6, 1.0));
}
void main(){
  if (uT <= 0.0) color = pick(uA, uBoxA, uSizeA, uv);
  else {
    vec2 grid = vec2(${GW}.0, ${GH}.0);
    vec2 cell = vec2(mod(uPair, ${COLS}.0), floor(uPair / ${COLS}.0));
    vec2 at = (cell * grid + clamp(uv * grid, vec2(0.5), grid - 0.5)) / (grid * vec2(${COLS}.0, ${ROWS}.0));
    vec2 v = (texture(uMotion, at).rg * 255.0 - 128.0) * 0.5 / vec2(1280.0, 720.0);
    color = mix(pick(uA, uBoxA, uSizeA, uv - uT * v), pick(uB, uBoxB, uSizeB, uv + (1.0 - uT) * v), uT);
  }
  float k = 1.0;
  if (uFade.x > 0.0) k *= (1.0 - soft(uv.x / 0.04)) * (1.0 - soft((1.0 - uv.x) / 0.04));
  if (uFade.y > 0.0) k *= 1.0 - uFade.y * soft(uv.y / 0.14);
  if (uFade.z > 0.0) k *= 1.0 - uFade.z * soft((1.0 - uv.y) / 0.22);
  color *= k;
}`;

type Slot = { tex: WebGLTexture; frame: number; w: number; h: number };

class GLRenderer implements StageRenderer {
  readonly name = "webgl2";
  private slots: Slot[] = [];
  private u: Record<string, WebGLUniformLocation | null> = {};
  private pool: [number, number];

  constructor(private gl: WebGL2RenderingContext, private set: number, motion: ImageBitmap) {
    const program = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader");
    gl.useProgram(program);
    for (const n of ["uView", "uRect", "uArea", "uA", "uB", "uMotion", "uBoxA", "uBoxB", "uPool", "uSizeA", "uSizeB", "uT", "uPair", "uFade"]) this.u[n] = gl.getUniformLocation(program, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);

    const k = set / 640;
    this.pool = [Math.max(...frameBoxes.map((b) => b[2] - b[0])) * k, Math.max(...frameBoxes.map((b) => b[3] - b[1])) * k];
    const make = (w: number, h: number) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, v);
      return tex;
    };
    gl.activeTexture(gl.TEXTURE2);
    make(COLS * GW, ROWS * GH);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, motion);
    gl.activeTexture(gl.TEXTURE0);
    for (let i = 0; i < POOL; i++) this.slots.push({ tex: make(this.pool[0], this.pool[1]), frame: -1, w: 0, h: 0 });
    gl.uniform1i(this.u.uA, 0);
    gl.uniform1i(this.u.uB, 1);
    gl.uniform1i(this.u.uMotion, 2);
    gl.uniform2f(this.u.uPool, this.pool[0], this.pool[1]);
  }

  prepare(i: number, near: number, bmp: ImageBitmap | undefined) {
    if (!bmp) return false;
    // Reuse the small copy of the same frame, else the texture furthest from where we are.
    let slot = this.slots[0];
    for (const s of this.slots) {
      if (s.frame === i) {
        if (s.w >= bmp.width) return false;
        slot = s;
        break;
      }
      if (s.frame < 0) { slot = s; break; }
      if (Math.abs(s.frame - near) > Math.abs(slot.frame - near)) slot = s;
    }
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, slot.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    slot.frame = i;
    slot.w = bmp.width;
    slot.h = bmp.height;
    return true;
  }

  holds(i: number) {
    const full = Math.floor(((frameBoxes[i][2] - frameBoxes[i][0]) * this.set) / 640);
    return this.slots.some((s) => s.frame === i && s.w >= full);
  }

  draw(a: number, t: number, v: View, fades: Fades, get: FrameSource) {
    const { gl, u } = this;
    const b = t > 0 ? a + 1 : a;
    for (const i of [a, b]) this.prepare(i, a, get(i));
    const A = this.slots.find((s) => s.frame === a), B = this.slots.find((s) => s.frame === b);
    if (!A || !B) return false;
    const p = frameBoxes[a], q = frameBoxes[b];
    // Only the part of the screen the character covers is shaded.
    const m = 0.01;
    gl.viewport(0, 0, v.width, v.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, B.tex);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.uniform2f(u.uView, v.width, v.height);
    gl.uniform4f(u.uRect, v.x, v.y, v.w, v.h);
    gl.uniform4f(u.uArea, Math.max(0, Math.min(p[0], q[0]) / 640 - m), Math.max(0, Math.min(p[1], q[1]) / 360 - m), Math.min(1, Math.max(p[2], q[2]) / 640 + m), Math.min(1, Math.max(p[3], q[3]) / 360 + m));
    gl.uniform4f(u.uBoxA, p[0] / 640, p[1] / 360, p[2] / 640, p[3] / 360);
    gl.uniform4f(u.uBoxB, q[0] / 640, q[1] / 360, q[2] / 640, q[3] / 360);
    gl.uniform2f(u.uSizeA, A.w, A.h);
    gl.uniform2f(u.uSizeB, B.w, B.h);
    gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uPair, a);
    gl.uniform3f(u.uFade, fades.side, fades.top, fades.bottom);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }

  destroy() {
    for (const s of this.slots) this.gl.deleteTexture(s.tex);
    this.slots = [];
  }
}

/** Plain crossfade for browsers without hardware WebGL 2. */
class CanvasRenderer implements StageRenderer {
  readonly name = "2d";
  constructor(private ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) {}
  prepare() { return false; }
  holds() { return false; }
  draw(a: number, t: number, v: View, fades: Fades, get: FrameSource) {
    const { ctx } = this;
    const A = get(a), B = t > 0 ? get(a + 1) : undefined;
    if (!A || (t > 0 && !B)) return false;
    const put = (bmp: ImageBitmap, i: number, alpha: number) => {
      const b = frameBoxes[i], kx = v.w / 640, ky = v.h / 360;
      ctx.globalAlpha = alpha;
      ctx.drawImage(bmp, v.x + b[0] * kx, v.y + b[1] * ky, (b[2] - b[0]) * kx, (b[3] - b[1]) * ky);
    };
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, v.width, v.height);
    put(A, a, 1 - (B ? t : 0));
    if (B) {
      ctx.globalCompositeOperation = "lighter"; // exact mix of premultiplied frames
      put(B, a + 1, t);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "destination-out";
    const edge = (x0: number, y0: number, x1: number, y1: number, s: number) => {
      if (s <= 0) return;
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, `rgba(0,0,0,${s})`);
      g.addColorStop(0.4, `rgba(0,0,0,${s * 0.55})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      if (x0 === x1) ctx.fillRect(v.x, Math.min(y0, y1), v.w, Math.abs(y1 - y0));
      else ctx.fillRect(Math.min(x0, x1), v.y, Math.abs(x1 - x0), v.h);
    };
    edge(v.x, 0, v.x + v.w * 0.04, 0, fades.side);
    edge(v.x + v.w, 0, v.x + v.w * 0.96, 0, fades.side);
    edge(0, v.y, 0, v.y + v.h * 0.14, fades.top);
    edge(0, v.y + v.h, 0, v.y + v.h * 0.78, fades.bottom);
    return true;
  }
  destroy() {}
}

export function createRenderer(canvas: HTMLCanvasElement | OffscreenCanvas, set: number, motion: ImageBitmap | null): StageRenderer {
  const gl = motion && (canvas as HTMLCanvasElement).getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  if (gl) return new GLRenderer(gl, set, motion);
  return new CanvasRenderer((canvas as HTMLCanvasElement).getContext("2d")!);
}
