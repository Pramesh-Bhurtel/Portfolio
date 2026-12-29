/** Height each section had, in % of the screen, when the 240 frames were matched to the page.
 *  Sections may grow; their share of the video stays the same, so every pose keeps its place. */
const SHARE: Record<string, number> = { hero: 170, about: 320, skills: 240, projects: 400, certificates: 230, experience: 115, contact: 130 };
const TOTAL = Object.values(SHARE).reduce((a, b) => a + b, 0) - 100;

type Part = { top: number; height: number; from: number; share: number };

export class PageMap {
  private parts: Part[] = [];
  max = 1;

  /** Reads the layout: call after load and after anything changes size. */
  measure() {
    let from = 0;
    this.parts = Object.entries(SHARE).flatMap(([id, share]) => {
      const el = document.getElementById(id);
      if (!el) return [];
      const part = { top: el.offsetTop, height: el.offsetHeight, from, share };
      from += share;
      return part;
    });
    this.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  }

  /** Scroll position to place in the video, 0..1. */
  progress(y: number) {
    let p = this.parts[0];
    if (!p) return 0;
    for (const q of this.parts) if (q.top <= y) p = q;
    return Math.min(1, Math.max(0, (p.from + ((y - p.top) / p.height) * p.share) / TOTAL));
  }
}
