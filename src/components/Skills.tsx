"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { skillRows, skillTabs } from "@/lib/content";
import { Behind, fadeOut, Heading, headingIn, useLive, type SectionRef } from "./shared";

function TabVisual({ id }: { id: string }) {
  const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: "easeInOut" as const });
  return (
    <svg className="tab-visual" viewBox="0 0 160 120" aria-hidden>
      {id === "code" && [0, 1, 2, 3, 4].map((i) => (
        <motion.path key={i} d={`M${[14, 30, 46, 30, 14][i]} ${22 + i * 19}h${[70, 88, 60, 74, 44][i]}`} className={i % 2 ? "hot" : ""}
          initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(5, i * 0.25), times: [0, 0.25, 0.85, 1] }} />
      ))}
      {id === "data" && <>
        <motion.path d="M12 98C44 92 52 66 78 68S118 40 146 18" className="hot" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={{ ...loop(4), times: [0, 0.6, 1] }} />
        {[20, 48, 76, 104, 132].map((x, i) => <motion.path key={x} d={`M${x} 106V${96 - i * 15}`} style={{ transformOrigin: "50% 100%" }} animate={{ scaleY: [0.45, 1, 0.45] }} transition={loop(3, i * 0.2)} />)}
      </>}
      {id === "create" && <>
        <motion.rect x="38" y="22" width="84" height="60" rx="8" animate={{ rotate: [-5, 5, -5] }} transition={loop(6)} style={{ transformOrigin: "50% 50%" }} />
        <motion.path d="M72 40l20 12-20 12z" className="hot" animate={{ scale: [1, 1.18, 1] }} transition={loop(2.4)} style={{ transformOrigin: "50% 50%" }} />
        <path d="M20 102h120" />
        <motion.circle cy="102" r="5" className="hot fill" animate={{ cx: [20, 140, 20] }} transition={loop(6)} />
      </>}
      {id === "secure" && <>
        <path d="M80 14l40 14v28c0 26-17 42-40 52-23-10-40-26-40-52V28z" />
        <motion.path d="M62 60l13 13 24-26" className="hot" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={{ ...loop(5), times: [0, 0.25, 0.85, 1] }} />
      </>}
      {id === "tools" && <>
        <circle cx="80" cy="60" r="40" />
        <motion.path d="M80 60V32" className="hot" animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }} style={{ transformOrigin: "50% 100%" }} />
        {[0, 1, 2, 3].map((i) => <motion.circle key={i} cx={80 + 40 * Math.cos(i * 1.571 + 0.785)} cy={60 + 40 * Math.sin(i * 1.571 + 0.785)} r="6" className="node" animate={{ scale: [1, 1.45, 1] }} transition={loop(2.4, i * 0.6)} />)}
      </>}
    </svg>
  );
}

/** Lives in the layer behind the character, so its effect runs only once it is really there. */
function Rows({ section }: { section: SectionRef }) {
  const rows = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = rows.current!;
    const ctx = gsap.context(() => {
      const st = { trigger: section.current, scrub: true };
      gsap.timeline({ scrollTrigger: { ...st, start: "top 70%", end: "bottom 80%" } })
        .fromTo(r, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: "none" })
        .to(r, { autoAlpha: 0, duration: 0.12, ease: "none" }, 0.88);
      r.querySelectorAll(".row").forEach((row, i) =>
        gsap.fromTo(row, { xPercent: i % 2 ? -42 : -4 }, { xPercent: i % 2 ? -4 : -42, ease: "none", scrollTrigger: { ...st, start: "top bottom", end: "bottom top" } }));
    });
    return () => ctx.revert();
  }, [section]);
  return (
    <div className="rows" ref={rows}>
      {skillRows.map((r) => <div className="row" key={r}>{r.repeat(4)}</div>)}
    </div>
  );
}

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const live = useLive(root);
  const [tab, setTab] = useState(0);
  const active = skillTabs[tab];

  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 60%", end: "top 5%", scrub: true } });
      headingIn(intro, el);
      intro.fromTo(el.querySelector(".console"), { "--in": 0, y: 120, rotateY: -28 }, { "--in": 1, y: 0, rotateY: 0, duration: 0.8, ease: "power3.out" }, 0.1);
      let step = 0;
      gsap.timeline({
        scrollTrigger: {
          trigger: el, start: "top top", end: "bottom bottom",
          onUpdate: (s) => {
            const n = Math.min(skillTabs.length - 1, Math.floor(s.progress * skillTabs.length));
            if (n !== step) setTab((step = n)); // a click holds until the next scroll step
          },
        },
      });
      fadeOut(el);
    }, el);
    return () => ctx.revert();
  }, []);

  const pick = (i: number) => setTab((i + skillTabs.length) % skillTabs.length);

  return (
    <section ref={root} id="skills" className="section" tabIndex={-1} data-inset="4" style={{ height: "240vh" }}>
      <Behind>
        <Rows section={root} />
      </Behind>
      <div className="pin skills">
        <Heading a="What I" b="bring." />
        <div className="console glass blur" data-fade>
          <div className="tabs" role="tablist" aria-label="Skill groups">
            {skillTabs.map((t, i) => (
              <button key={t.id} id={`tab-${t.id}`} role="tab" aria-selected={i === tab} aria-controls="skill-panel" tabIndex={i === tab ? 0 : -1}
                onClick={() => pick(i)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                  if (!d) return;
                  pick(tab + d);
                  (e.currentTarget.parentElement!.children[(tab + d + skillTabs.length) % skillTabs.length] as HTMLElement).focus();
                }}>
                {i === tab && <motion.i layoutId="tab-pill" className="pill" transition={{ type: "spring", stiffness: 320, damping: 32 }} />}
                <span>{t.tab}</span>
              </button>
            ))}
          </div>
          <div className="panel" id="skill-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`}>
            <AnimatePresence mode="wait">
              <motion.div key={active.id} className="panel-in" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.22 }}>
                <div>
                  <ul>{active.items.map((s, i) => (
                    <motion.li key={s} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.08 }}>{s}</motion.li>
                  ))}</ul>
                  {active.tags.length > 0 && <div className="tags">{active.tags.map((t) => <span key={t}>{t}</span>)}</div>}
                </div>
                {live ? <TabVisual id={active.id} /> : <span />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
