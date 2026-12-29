"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { journey } from "@/lib/content";
import { fadeOut, Heading, useFit, useLive } from "./shared";

// Four milestones share a screen; the path carries on to the next screen as you scroll.
const PER_SCREEN = 4;
const SCREENS = Math.ceil(journey.length / PER_SCREEN);
// Scroll, in % of the screen: where the second screen starts to come in, from one screen to the
// next, the slide itself, and between two cards. The height of #experience in globals.css is set to match.
const PACE = { wide: { first: 95, next: 150, pan: 60, gap: 17 }, tall: { first: 85, next: 118, pan: 46, gap: 13 } };

// Pin positions in % of the stage. The middle stays clear for the character.
const WIDE = [[15, 48], [31, 35], [69, 48], [85, 35]];

/** Portrait: two rows sharing whatever height is left under the frame and heading. */
function tallLayout(w: number, h: number) {
  // On short phones the heading moves up beside the character (see globals.css).
  const heading = h < 700 ? 18 : Math.min(w * 0.09, 70) * 1.15 + 26;
  const top = 64 + w * 0.5625 + heading;
  const step = (h - top - 20) / 2;
  const y = (row: number, drop: number) => ((top + row * step + drop) / h) * 100;
  return { pins: [[27, y(0, 0)], [73, y(0, 12)], [27, y(1, 0)], [73, y(1, 12)]], card: Math.min(w * 0.41, (step - 30) * 1.5), height: Math.min(w * 0.41, step - 30) };
}

/** The path as one curve through every pin, cut into the piece that each screen shows. */
function routes(pins: number[][], tall: boolean) {
  const all = journey.map((_, i) => [Math.floor(i / PER_SCREEN) * 100 + pins[i % PER_SCREEN][0], pins[i % PER_SCREEN][1]]);
  const end = (SCREENS - 1) * 100;
  const pts = tall ? [[-5, all[0][1] + 3], ...all, [end + 108, 98]] : [[-4, 72], ...all, [end + 104, 62]];
  return Array.from({ length: SCREENS }, (_, s) => {
    const x = (n: number) => n - s * 100;
    const first = s * PER_SCREEN, last = Math.min(pts.length - 1, first + PER_SCREEN + 1);
    let d = `M${x(pts[first][0])} ${pts[first][1]}`;
    for (let i = first; i < last; i++) {
      const [a, b, c, e] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
      const k = 5.2;
      d += `C${x(b[0] + (c[0] - a[0]) / k)} ${b[1] + (c[1] - a[1]) / k} ${x(c[0] - (e[0] - b[0]) / k)} ${c[1] - (e[1] - b[1]) / k} ${x(c[0])} ${c[1]}`;
    }
    return d;
  });
}

export default function Journey() {
  const root = useRef<HTMLElement>(null);
  useLive(root);
  useFit(root, ".stop-card");
  const [tall, setTall] = useState<ReturnType<typeof tallLayout> | null>(null);
  useEffect(() => {
    const mq = matchMedia("(max-aspect-ratio: 105/100)");
    let width = 0;
    // Width only: a phone's address bar changes the height on every scroll.
    const f = () => {
      if (innerWidth === width) return;
      width = innerWidth;
      setTall(mq.matches ? tallLayout(innerWidth, document.documentElement.clientHeight) : null);
    };
    f();
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);
  const pins = tall ? tall.pins : WIDE;

  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      // One unit is 1% of the screen height of scrolling, so the timing reads like the layout.
      const length = (el.offsetHeight / innerHeight) * 100 - 103 + 65;
      const pace = tall ? PACE.tall : PACE.wide;
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 65%", end: "bottom 103%", scrub: true, invalidateOnRefresh: true } });
      tl.from(el.querySelectorAll(".heading .line > *"), { yPercent: 115, rotate: 4, duration: 24, stagger: 6, ease: "power3.out" }, 0);
      const world = el.querySelector(".world");
      const stops = [...el.querySelectorAll(".stop")];
      el.querySelectorAll(".leg").forEach((leg, s) => {
        const begin = s ? pace.first + (s - 1) * pace.next : 5;
        if (s) tl.fromTo(world, { x: () => -(s - 1) * innerWidth }, { x: () => -s * innerWidth, duration: pace.pan, ease: "sine.inOut", immediateRender: false }, begin);
        tl.fromTo(leg.querySelector("mask path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: s ? 100 : 72, ease: "none" }, begin);
        stops.slice(s * PER_SCREEN, (s + 1) * PER_SCREEN).forEach((stop, i) => {
          const at = begin + (s ? 28 + i * pace.gap : 12 + i * 13);
          tl.fromTo(stop.querySelector(".pin-dot"), { scale: 0 }, { scale: 1, duration: 10, ease: "back.out(3)" }, at);
          tl.fromTo(stop.querySelector(".stop-card"), { "--in": 0, y: 70, rotateX: -50 }, { "--in": 1, y: 0, rotateX: 0, duration: 17, ease: "power3.out" }, at + 2);
        });
      });
      tl.to({}, { duration: 0.01 }, length);
      fadeOut(el, 99, 92);
    }, el);
    return () => ctx.revert();
  }, [tall]);

  const legs = routes(pins, !!tall);
  return (
    <section ref={root} id="experience" className="section" tabIndex={-1} data-inset="14">
      <div className="pin journey">
        <Heading a="The path" b="so far." />
        <div className="world" style={{ width: `${SCREENS * 100}%` }}>
          {legs.map((d, s) => (
            <svg className="route leg" key={s} style={{ left: `${(s * 100) / SCREENS}%`, width: `${100 / SCREENS}%` }} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden data-fade>
              <mask id={`route-mask-${s}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
                <path d={d} pathLength={1} strokeDasharray="1" stroke="#fff" strokeWidth="4" fill="none" />
              </mask>
              <g mask={`url(#route-mask-${s})`}>
                <path d={d} className="route-halo" />
                <path d={d} className="route-line" />
              </g>
            </svg>
          ))}
          <ol style={tall ? { "--s": `${tall.card}px`, "--h": `${tall.height}px` } as CSSProperties : undefined}>
            {journey.map((j, i) => {
              const [x, y] = pins[i % PER_SCREEN];
              return (
                <li className="stop" key={j.title} style={{ left: `${(Math.floor(i / PER_SCREEN) * 100 + x) / SCREENS}%`, top: `${y}%` }}>
                  <span className="pin-dot" data-fade />
                  <div className="stop-card glass blur" data-fade>
                    <p className="kicker">{j.when}</p>
                    <h3>{j.title}</h3>
                    <p>{j.where}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
