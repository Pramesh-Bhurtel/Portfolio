"use client";
import { useEffect, useRef, type PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, type Project, type Visual } from "@/lib/content";
import { current } from "@/lib/character";
import { fadeOut, Heading, headingIn, upright, useFit, useLive } from "./shared";

const inf = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: "easeInOut" as const });

function Art({ kind }: { kind: Visual }) {
  const fans = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    return [160 + Math.cos(a) * (i % 2 ? 92 : 74), 90 + Math.sin(a) * (i % 2 ? 66 : 56)].map((n) => +n.toFixed(1));
  });
  return (
    <svg className="art" viewBox="0 0 320 180" aria-hidden>
      {kind === "cricket" && <>
        {fans.map(([x, y], i) => <g key={i}>
          <path d={`M160 90L${x} ${y}`} className="dim" />
          <motion.circle cx={x} cy={y} r="7" animate={{ opacity: [0.45, 1, 0.45] }} transition={inf(2.6, i * 0.28)} />
        </g>)}
        <circle cx="160" cy="90" r="37" className="hot solid" />
        <g transform="rotate(38 156 90)">
          <path d="M156 60v17" />
          <path d="M150 80q0-3 3-3h6q3 0 3 3v31q0 5-6 5t-6-5z" />
          <path d="M156 84v25" className="dim" />
        </g>
        <circle cx="178" cy="104" r="6" className="hot" /><path d="M174.5 100q4 4 0 8" className="hot" />
      </>}
      {kind === "site" && <>
        <rect x="70" y="18" width="180" height="144" rx="12" />
        <path d="M70 44h180" className="dim" /><circle cx="86" cy="31" r="3" className="hot" /><circle cx="98" cy="31" r="3" />
        <path d="M112 44v118" className="dim" /><path d="M82 62h18M82 78h18M82 94h18" />
        <path d="M150 66v38M160 66v38M170 66v38M147 63h12M161 63h12" className="hot" />
        {[0, 1, 2].map((i) => <motion.path key={i} d={`M${[192, 128, 128][i]} ${[80, 122, 140][i]}h${[38, 100, 72][i]}`} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...inf(6, i * 0.4), times: [0, 0.25, 0.85, 1] }} />)}
      </>}
      {kind === "football" && <>
        <rect x="36" y="22" width="248" height="136" rx="6" /><path d="M160 22v136M36 58h34v64H36M284 58h-34v64h34" /><circle cx="160" cy="90" r="26" />
        <path id="pass" d="M60 120C110 40 150 150 200 70S262 80 280 92" className="dim" strokeDasharray="4 6" />
        <motion.circle r="6" className="hot fill" animate={{ cx: [60, 98, 140, 200, 236, 280], cy: [120, 82, 102, 70, 70, 92] }} transition={inf(4.5)} />
        <motion.circle cx="280" cy="92" r="12" className="hot" animate={{ scale: [0, 0, 2.2], opacity: [0, 1, 0] }} transition={{ ...inf(4.5), times: [0, 0.94, 1] }} />
      </>}
      {kind === "campaign" && <>
        <path d="M58 78v26h20l40 24V54L78 78z" className="hot" />
        {[0, 1, 2].map((i) => <motion.path key={i} d={`M${136 + i * 22} ${66 - i * 14}q${18 + i * 8} ${25 + i * 14} 0 ${50 + i * 28}`} animate={{ opacity: [0.1, 1, 0.1], x: [-5, 5, -5] }} transition={inf(2.2, i * 0.25)} />)}
        {[0, 1, 2].map((i) => <motion.g key={i} animate={{ scale: [0, 1, 1, 0], y: [16, 0, 0, -10] }} transition={{ ...inf(4.4, 0.5 + i * 0.6), times: [0, 0.2, 0.7, 1] }}>
          <rect x={226 + (i % 2) * 14} y={30 + i * 44} width="48" height="28" rx="14" /><path d={`M${240 + (i % 2) * 14} ${44 + i * 44}l6 6 12-12`} className="hot" />
        </motion.g>)}
      </>}
      {kind === "shield" && <>
        <path d="M206 26l44 15v34c0 32-19 52-44 64-25-12-44-32-44-64V41z" />
        <path d="M188 82l13 13 25-27" className="hot" />
        {[0, 1, 2].map((i) => <g key={i}>
          <path d={`M30 ${56 + i * 30}h118`} className="dim" />
          <motion.circle cy={56 + i * 30} r="4" className={i === 1 ? "hot fill" : ""} animate={{ cx: [30, 146], opacity: [0, 1, 0] }} transition={inf(3, i * 0.7)} />
        </g>)}
      </>}
      {kind === "voice" && <>
        <circle cx="160" cy="90" r="66" className="dim" />
        {[50, 36, 22].map((r, i) => <motion.circle key={r} cx="160" cy="90" r={r} className={i === 1 ? "" : "hot"} animate={{ scale: [1, 1.09, 0.97, 1], opacity: [0.55, 1, 0.7, 0.55] }} transition={inf(2.6, i * 0.2)} />)}
        <circle cx="160" cy="90" r="7" className="hot fill" />
        {[-1, 1].flatMap((side) => [0, 1, 2, 3].map((i) => <motion.path key={`${side}${i}`} d={`M${160 + side * (84 + i * 13)} ${72 + i * 3}v${36 - i * 6}`} style={{ transformOrigin: "50% 50%", transformBox: "fill-box" }} animate={{ scaleY: [0.3, 1, 0.45, 0.85, 0.3] }} transition={inf(2, i * 0.2)} />))}
      </>}
      {kind === "slash" && <>
        <path d="M160 34c6 26 36 36 36 70a36 36 0 0 1-72 0c0-18 11-26 16-40 6 8 8 12 10 18 8-14 12-30 10-48z" />
        <path d="M160 100c3 11 14 15 14 27a14 14 0 0 1-28 0c0-11 11-15 14-27z" className="hot" />
        <motion.path d="M72 146C122 126 196 84 250 30" className="hot" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }} transition={{ ...inf(2.8), times: [0, 0.35, 1] }} />
      </>}
      {kind === "viva" && <>
        <path d="M84 34h104a14 14 0 0 1 14 14v44a14 14 0 0 1-14 14h-62l-24 22v-22h-18a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14z" />
        <path d="M124 60a12 12 0 1 1 17 11c-4 2-5 4-5 8M136 90v.5" className="hot" />
        {[0, 1, 2, 3, 4].map((i) => <motion.path key={i} d={`M${220 + i * 11} 76v28`} style={{ transformOrigin: "50% 50%", transformBox: "fill-box" }} animate={{ scaleY: [0.25, 1, 0.4, 0.85, 0.25] }} transition={inf(2.2, i * 0.22)} />)}
      </>}
      {kind === "keys" && <>
        <rect x="60" y="62" width="200" height="82" rx="8" />
        {[1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${60 + i * 25} 62v82`} className="dim" />)}
        {[1, 2, 4, 5, 6].map((i, n) => <motion.rect key={i} x={53 + i * 25} y="62" width="14" height="48" rx="3" className={n % 2 ? "solid" : "solid hot"} animate={{ y: [0, 5, 0] }} transition={inf(2.4, n * 0.34)} />)}
        <path d="M84 44c18-20 34 14 52-4s34 14 52-4 30 8 48 0" className="hot" />
      </>}
      {kind === "frames" && [0, 1, 2, 3].map((i) => (
        <motion.g key={i} animate={{ opacity: [0.25, 1, 0.25] }} transition={inf(3.2, i * 0.4)}>
          <rect x={66 + i * 30} y={36 + i * 10} width="98" height="78" rx="10" />
          {i === 3 && <><circle cx="205" cy="92" r="10" className="hot" /><path d="M187 126q18-24 36 0" className="hot" /></>}
        </motion.g>
      ))}
    </svg>
  );
}

function Card({ p }: { p: Project }) {
  const slot = useRef<HTMLDivElement>(null);
  const live = useLive(slot);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const spring = { stiffness: 160, damping: 18 };
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), spring);
  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <div ref={slot} className="reel-slot" onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <motion.article className="project glass" data-fade style={{ rotateX, rotateY }}>
        {live && <Art kind={p.visual} />}
        <p className="kicker">{p.kicker}</p>
        <h3>{p.title}</h3>
        <p className="what">{p.text}</p>
        <p className="more"><b>My part</b> {p.part}</p>
        {p.tech && <p className="more"><b>Built with</b> {p.tech}</p>}
        <div className="foot">
          <span className="state">{p.status}</span>
          {p.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" aria-label={`${l.label}: ${p.title}`}>{l.label}</a>)}
        </div>
      </motion.article>
    </div>
  );
}

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  useFit(root, ".project");
  useEffect(() => {
    const el = root.current!;
    const track = el.querySelector<HTMLElement>(".reel")!;
    const slots = [...el.querySelectorAll<HTMLElement>(".reel-slot")];
    const glass = slots.map((s) => s.querySelector<HTMLElement>(".glass")!);
    let centres: number[] = [];
    let half = 0;
    const measure = () => {
      centres = slots.map((s) => s.offsetLeft + s.offsetWidth / 2);
      half = slots[0].offsetWidth / 2 + 24;
    };
    // Uses cached offsets, so turning the cards never forces a layout while scrolling.
    const turn = () => {
      const x = Number(gsap.getProperty(track, "x"));
      slots.forEach((s, i) => {
        const at = centres[i] + x;
        if (at < -half * 1.5 || at > innerWidth + half * 1.5) return; // off screen
        s.style.transform = `perspective(1100px) rotateY(${(at / innerWidth - 0.5) * -26}deg)`;
        // Blur costs a lot, and shows nothing unless the character is behind this card.
        glass[i].classList.toggle("blur", current.character?.behind(at - half, at + half) ?? false);
      });
    };
    measure();
    let reel: ScrollTrigger | undefined;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 60%", end: "top 5%", scrub: true } });
      headingIn(intro, el);
      reel = gsap.fromTo(track, { x: () => innerWidth * 0.55 }, {
        x: () => -(track.scrollWidth - innerWidth), ease: "none", onUpdate: turn,
        scrollTrigger: { trigger: el, start: () => (upright() ? "top 20%" : "top 60%"), end: "bottom bottom", scrub: true, invalidateOnRefresh: true, onRefresh: () => { measure(); turn(); } },
      }).scrollTrigger;
      fadeOut(el);
    }, el);
    turn();
    // Tabbing to a link brings its card to the middle, by scrolling the page to where it is.
    const onFocus = (e: FocusEvent) => {
      const i = slots.findIndex((s) => s.contains(e.target as Node));
      if (i < 0 || !reel || !(e.target as Element).matches(":focus-visible")) return;
      const from = innerWidth * 0.55, to = -(track.scrollWidth - innerWidth);
      const p = Math.min(0.97, Math.max(0.25, (from - (innerWidth / 2 - centres[i])) / (from - to)));
      const y = reel.start + p * (reel.end - reel.start);
      requestAnimationFrame(() => scrollTo(0, y));
    };
    el.addEventListener("focusin", onFocus);
    return () => {
      el.removeEventListener("focusin", onFocus);
      ctx.revert();
    };
  }, []);
  return (
    <section ref={root} id="projects" className="section" tabIndex={-1} data-inset="45" data-inset-tall="2">
      <div className="pin projects">
        <Heading a="Code and" b="community." />
        <div className="reel">{projects.map((p) => <Card key={p.title} p={p} />)}</div>
      </div>
    </section>
  );
}
