"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { person } from "@/lib/content";
import { Behind, fadeOut, useLive } from "./shared";

export default function Hero({ open, go }: { open: boolean; go: (id: string) => void }) {
  const root = useRef<HTMLElement>(null);
  useLive(root);
  const word = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => fadeOut(root.current!, 100, 70));
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!open || !word.current) return;
    const el = word.current;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll("span"), { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: { each: 0.06, from: "center" }, delay: 0.25 });
      gsap.fromTo(el, { yPercent: 0, autoAlpha: 1 }, {
        yPercent: -45, autoAlpha: 0, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 45%", scrub: true },
      });
    });
    return () => ctx.revert();
  }, [open]);

  const item = {
    hidden: { opacity: 0, y: 30 },
    show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.7 + i * 0.12, duration: 0.9, ease: [0.16, 1, 0.3, 1] as const } }),
  };
  const state = open ? "show" : "hidden";

  return (
    <section ref={root} id="hero" className="section" tabIndex={-1} style={{ height: "170vh" }}>
      <Behind>
        <div ref={word} className="giant">
          {person.first.split("").map((c, i) => <b key={i}><span>{c}</span></b>)}
        </div>
      </Behind>
      <div className="pin hero" data-fade>
        <motion.div custom={0} variants={item} initial="hidden" animate={state}>
          <h1>{person.name}</h1>
          <p className="role">{person.role}</p>
        </motion.div>
        <motion.p className="hero-line" custom={1} variants={item} initial="hidden" animate={state}>{person.line}</motion.p>
        <motion.div custom={2} variants={item} initial="hidden" animate={state}>
          <button className="btn glass blur" onClick={() => go("projects")}>
            View work <svg viewBox="0 0 20 20" aria-hidden><path d="M4 10h12M11 5l5 5-5 5" /></svg>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
