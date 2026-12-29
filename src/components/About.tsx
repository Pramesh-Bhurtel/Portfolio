"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { statement, stats } from "@/lib/content";
import { fadeOut, Heading, headingIn, useLive } from "./shared";

export default function About() {
  const root = useRef<HTMLElement>(null);
  useLive(root);
  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 55%", end: "top top", scrub: true } });
      headingIn(intro, el);
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top 15%", end: "bottom bottom", scrub: true } });
      tl.fromTo(q(".word"), { "--lit": 0 }, { "--lit": 1, duration: 0.12, stagger: 0.42 / q(".word").length }, 0)
        .to(q(".about-say"), { yPercent: -18, autoAlpha: 0, duration: 0.09, ease: "power1.in" }, 0.6)
        .fromTo(q(".strip"), { "--in": 0, y: 140, rotateX: -35 }, { "--in": 1, y: 0, rotateX: 0, duration: 0.14, ease: "power3.out" }, 0.71);
      q(".stat").forEach((s, i) => {
        const num = s.querySelector<HTMLElement>(".num")!;
        const end = stats[i].value;
        const o = { v: 0 };
        num.textContent = "0"; // the server renders the final value
        tl.to(o, { v: end, duration: 0.09, ease: "power1.out", onUpdate: () => { num.textContent = String(Math.round(o.v)); } }, 0.74 + i * 0.025);
        tl.fromTo(s.querySelector(".tick"), { scaleX: 0 }, { scaleX: 1, duration: 0.09 }, 0.74 + i * 0.025);
      });
      tl.to({}, { duration: 0.02 }, 0.98);
      fadeOut(el);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="about" className="section" tabIndex={-1} data-inset="70" style={{ height: "320vh" }}>
      <div className="pin about">
        <div className="about-say">
          <Heading a="Driven by" b="curiosity." />
          <p className="statement" data-fade>
            {statement.split(" ").map((w, i) => <span className="word" key={i}>{w} </span>)}
          </p>
        </div>
        <div className="strip glass blur" data-fade>
          {stats.map((s) => (
            <div className="stat" key={s.label}>
              <span className="num">{s.value}</span>
              <span className="tick" />
              <span className="lab">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
