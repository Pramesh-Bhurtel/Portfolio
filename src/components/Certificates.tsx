"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { certificates } from "@/lib/content";
import { fadeOut, Heading, headingIn, useLive } from "./shared";

/** Phones and upright tablets show three cards at a time, then slide to the rest. */
const upright = () => innerWidth / innerHeight <= 1.05;
const HEIGHT = 290;


function Art({ kind }: { kind: string }) {
  if (kind === "shell")
    return (
      <svg className="art" viewBox="0 0 240 120" aria-hidden>
        <rect x="48" y="14" width="144" height="92" rx="10" />
        <path d="M48 36h144" className="dim" />
        <path d="M66 56l12 10-12 10" className="hot" />
        <motion.path d="M90 78h34" className="hot" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
      </svg>
    );
  if (kind === "python")
    return (
      <svg className="art" viewBox="0 0 240 120" aria-hidden>
        <path d="M28 34l16 14-16 14" className="hot" />
        {[0, 1, 2].map((i) => <motion.path key={i} d={`M${[60, 78, 78][i]} ${48 + i * 22}h${[120, 88, 58][i]}`} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ duration: 5, delay: i * 0.5, times: [0, 0.2, 0.85, 1], repeat: Infinity }} />)}
        <motion.path d="M150 84v16" className="hot" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} />
      </svg>
    );
  if (kind === "team")
    return (
      <svg className="art" viewBox="0 0 240 120" aria-hidden>
        <path d="M120 60L62 28M120 60l58-32M120 60L62 94M120 60l58 34" className="dim" />
        {[[62, 28], [178, 28], [62, 94], [178, 94]].map(([x, y], i) => <motion.circle key={i} cx={x} cy={y} r="10" animate={{ scale: [1, 1.18, 1] }} transition={{ duration: 3, delay: i * 0.5, repeat: Infinity }} />)}
        <rect x="98" y="42" width="44" height="36" rx="8" className="hot" />
        <path d="M112 54l-6 6 6 6M128 54l6 6-6 6" className="hot" />
      </svg>
    );
  if (kind === "medal")
    return (
      <svg className="art" viewBox="0 0 240 120" aria-hidden>
        <path d="M100 10l14 32M140 10l-14 32" className="dim" />
        <circle cx="120" cy="72" r="34" />
        <motion.circle cx="120" cy="72" r="25" className="hot" strokeDasharray="4 7" animate={{ rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }} />
        <path d="M111 65a9 9 0 1 1 16 6l-16 14h18" className="hot" />
      </svg>
    );
  return (
    <svg className="art" viewBox="0 0 240 120" aria-hidden>
      {[18, 34, 50].map((r) => <circle key={r} cx="120" cy="60" r={r} className="dim" />)}
      <motion.path d="M120 60L120 10" className="hot" animate={{ rotate: 360 }} transition={{ duration: 5, repeat: Infinity, ease: "linear" }} style={{ transformOrigin: "50% 100%" }} />
      {[[146, 38, 0.6], [92, 78, 3.1], [150, 88, 1.9]].map(([x, y, d]) => <motion.circle key={x} cx={x} cy={y} r="4" className="hot fill" animate={{ opacity: [0, 1, 0] }} transition={{ duration: 2.5, delay: d, repeat: Infinity, repeatDelay: 2.5 }} />)}
    </svg>
  );
}

export default function Certificates() {
  const root = useRef<HTMLElement>(null);
  const live = useLive(root);
  useEffect(() => {
    const el = root.current!;
    const grid = el.querySelector<HTMLElement>(".cert-grid")!;
    const cards = [...el.querySelectorAll<HTMLElement>(".cert")];
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 60%", end: "top 5%", scrub: true } });
      headingIn(intro, el);
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 45%", end: "+=150%", scrub: true, invalidateOnRefresh: true,
        // Only while they cross the character is there anything behind the glass to blur.
        onUpdate: (s) => el.classList.toggle("crossing", s.progress < 0.97) } });
      cards.forEach((c, i) => {
        // Deal in from the left onto one pile, then travel to the grid slot and flip.
        const pile = () => innerWidth * 0.5 - (grid.offsetLeft + c.offsetLeft + c.offsetWidth / 2);
        const drop = () => cards[0].offsetTop - c.offsetTop;
        tl.fromTo(c, { x: () => -innerWidth * 0.75 - c.offsetLeft, y: () => drop() + 80, rotate: -38 },
          { x: () => pile() + i * 16, y: () => drop() + i * 12, rotate: i ? 6 : -5, duration: 0.5, ease: "power2.out" }, i * 0.2);
        tl.to(c, { x: 0, y: 0, rotate: 0, duration: 0.55, ease: "power2.inOut" }, 0.95 + i * 0.1);
        tl.fromTo(c.querySelector(".flip"), { rotateY: 180 }, { rotateY: 0, duration: 0.55, ease: "power2.inOut" }, 0.95 + i * 0.1);
      });
      // The timeline above ends 105% into the section; the slide follows after time to read.
      gsap.fromTo(grid, { x: 0 }, { x: () => (upright() ? -innerWidth : 0), ease: "sine.inOut", immediateRender: false,
        scrollTrigger: { trigger: el, start: "top -122%", end: "top -160%", scrub: true, invalidateOnRefresh: true } });
      fadeOut(el);
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} id="certificates" className="section" tabIndex={-1} data-inset="108" style={{ height: `${HEIGHT}vh` }}>
      <div className="pin certs">
        <Heading a="Always" b="learning." />
        <div className="cert-grid">
          {certificates.map((c) => (
            <div className="cert" key={c.title}>
              <div className="flip">
                <div className="face glass" data-fade>
                  {live && <Art kind={c.visual} />}
                  <p className="kicker">{c.when}</p>
                  <h3>{c.title}</h3>
                  <p className="by">{c.by}</p>
                </div>
                <div className="face back glass" data-fade aria-hidden>
                  <svg viewBox="0 0 120 120"><circle cx="60" cy="50" r="28" /><circle cx="60" cy="50" r="19" className="hot" /><path d="M44 74l-8 32 24-12 24 12-8-32" /><path d="M51 50l7 7 13-14" className="hot" /></svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
