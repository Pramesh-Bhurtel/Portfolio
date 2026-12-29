"use client";
import { useEffect, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Two-line heading: Inter Tight, then bold italic Fraunces in red. */
export function Heading({ a, b }: { a: string; b: string }) {
  return (
    <h2 className="heading" data-fade>
      <span className="line"><span>{a}</span></span>
      <span className="line"><em>{b}</em></span>
    </h2>
  );
}

export function headingIn(tl: gsap.core.Timeline, root: Element, at = 0) {
  tl.from(root.querySelectorAll(".heading .line > *"), { yPercent: 115, rotate: 4, duration: 0.5, stagger: 0.12, ease: "power3.out" }, at);
}

/** Fade everything out before it can slide under the header links. */
export function fadeOut(section: HTMLElement, start = 103, end = 93) {
  gsap.fromTo(section, { "--out": 1 }, {
    "--out": 0, ease: "none", immediateRender: false,
    scrollTrigger: { trigger: section, start: `bottom ${start}%`, end: `bottom ${end}%`, scrub: true },
  });
}

/** Marks a section while it is on screen; everything that loops pauses outside of it. */
export function useLive(ref: RefObject<HTMLElement | null>) {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      el.classList.toggle("live", e.isIntersecting);
      setLive(e.isIntersecting);
    }, { rootMargin: "8% 20%" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return live;
}

/** Renders into the fixed layer that sits behind the character. */
export function Behind({ children }: { children: ReactNode }) {
  const host = useSyncExternalStore(() => () => {}, () => document.getElementById("behind"), () => null);
  return host ? createPortal(children, host) : null;
}

export type SectionRef = RefObject<HTMLElement | null>;
