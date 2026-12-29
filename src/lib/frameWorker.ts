import { FrameEngine, type Stage } from "./frameEngine";

// Decoding, uploading and drawing the character happen here, away from the page's own work.
export type ToWorker =
  | { type: "start"; canvas: OffscreenCanvas; stage: Stage; at: number }
  | { type: "move"; progress: number; cursor: number }
  | { type: "resize"; stage: Stage }
  | { type: "watch" };
export type FromWorker =
  | { type: "progress"; value: number }
  | { type: "loaded" }
  | { type: "failed" }
  | { type: "state"; value: FrameEngine["debug"] };

const scope = self as unknown as { postMessage(m: FromWorker): void; onmessage: ((e: MessageEvent<ToWorker>) => void) | null };
const nextFrame = typeof requestAnimationFrame === "function" ? requestAnimationFrame.bind(self) : (f: (t: number) => void) => setTimeout(() => f(performance.now()), 8);

let engine: FrameEngine | null = null;
let progress = 0;
let running = false;
let last = 0;
let quiet = 0;
let watched = false;

function step(now: number) {
  const dt = Math.min(now - last, 50) / 1000;
  last = now;
  const before = engine!.draws;
  const moving = engine!.tick(progress, Math.max(dt, 0));
  if (watched && engine!.draws !== before) scope.postMessage({ type: "state", value: engine!.debug });
  // Stay awake briefly after the last movement so the frames around it get decoded.
  quiet = moving ? 0 : quiet + dt;
}
function loop() {
  step(performance.now());
  if (quiet < 0.8) nextFrame(loop);
  else running = false;
}
function wake() {
  quiet = 0;
  if (running || !engine) return;
  running = true;
  last = performance.now();
  nextFrame(loop);
}

scope.onmessage = ({ data }) => {
  if (data.type === "start") {
    const e = new FrameEngine(data.canvas, data.stage);
    e.load((value) => scope.postMessage({ type: "progress", value }), data.at).then(
      () => { engine = e; scope.postMessage({ type: "state", value: e.debug }); scope.postMessage({ type: "loaded" }); },
      () => scope.postMessage({ type: "failed" }),
    );
    early = e;
  } else if (data.type === "move") {
    progress = data.progress;
    if (engine) {
      engine.cursor = data.cursor;
      if (running) step(performance.now()); // draw now, so it lands in the same refresh as the page
    }
    wake();
  } else if (data.type === "resize") {
    early?.resize(data.stage);
    wake();
  } else {
    watched = true;
    if (engine) scope.postMessage({ type: "state", value: engine.debug });
  }
};
let early: FrameEngine | null = null; // exists before its frames are loaded
