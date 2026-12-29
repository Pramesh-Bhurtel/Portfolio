"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { person, social } from "@/lib/content";
import { useFit, useLive } from "./shared";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  useLive(root);
  useFit(root, ".contact");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 55%", end: "bottom 101%", scrub: true } });
      tl.from(el.querySelectorAll(".closing .ch"), { yPercent: 120, rotate: 8, duration: 0.5, stagger: 0.025, ease: "power3.out" }, 0)
        .fromTo(el.querySelector(".mail"), { "--in": 0, y: 110, rotateX: -40 }, { "--in": 1, y: 0, rotateX: 0, duration: 0.6, ease: "power3.out" }, 0.25)
        .fromTo(el.querySelector(".flap"), { scaleY: 1, svgOrigin: "48 34" }, { scaleY: -0.85, svgOrigin: "48 34", duration: 0.4, ease: "power1.inOut" }, 0.6)
        .fromTo(el.querySelector(".letter"), { y: 0 }, { y: -26, duration: 0.4, ease: "power2.out" }, 0.8)
        .fromTo(el.querySelectorAll(".actions .btn"), { "--in": 0, y: 50 }, { "--in": 1, y: 0, duration: 0.4, stagger: 0.1, ease: "power3.out" }, 0.55);
    }, el);
    return () => ctx.revert();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
    } catch {
      const t = document.createElement("textarea");
      t.value = person.email;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
  };
  const letters = (s: string) => s.split(" ").map((w, i) => (
    <span className="w" key={i}>{w.split("").map((c, k) => <span className="chw" key={k}><span className="ch">{c}</span></span>)}</span>
  ));

  return (
    <section ref={root} id="contact" className="section" tabIndex={-1} data-inset="30">
      <div className="pin contact">
        <h2 className="closing" aria-label="Let's build something lasting.">
          <span aria-hidden>{letters("Let’s build")}</span>
          <em aria-hidden>{letters("something lasting.")}</em>
        </h2>
        <div className="reach">
          <div className="mail glass">
            <svg viewBox="0 0 96 84" aria-hidden>
              <path d="M8 34h80v44H8z" />
              <g className="letter"><rect x="20" y="36" width="56" height="34" rx="3" className="paper" /><path d="M29 46h38M29 54h24" className="hot" /></g>
              <path d="M8 78V34l40 26 40-26v44z" className="front" />
              <path d="M8 34l40 26 40-26" className="flap" />
            </svg>
            <address>
              <small>{person.place}</small>
              <span className="mail-row">
                <a href={`mailto:${person.email}`}><strong>{person.email}</strong></a>
                <button className={copied ? "copy done" : "copy"} onClick={copy} aria-label="Copy email address" title="Copy email address">
                  <svg viewBox="0 0 20 20" aria-hidden>{copied ? <path d="M4 10.5l4 4 8-9" className="hot" /> : <><rect x="7" y="7" width="10" height="10" rx="2.5" /><path d="M13 4.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v7.5A1.5 1.5 0 0 0 4 13h.5" /></>}</svg>
                </button>
                <span className="said" role="status">{copied ? "Copied" : ""}</span>
              </span>
              <a className="phone" href={`tel:${person.phone.replaceAll(" ", "")}`}>{person.phone}</a>
            </address>
          </div>
          <div className="actions">
            {social.map((l) => <a className="btn glass" key={l.label} href={l.href} target="_blank" rel="me noreferrer">{l.label}</a>)}
          </div>
        </div>
      </div>
    </section>
  );
}
