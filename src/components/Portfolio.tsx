"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Character, current } from "@/lib/character";
import { PageMap } from "@/lib/pageMap";
import { upright } from "./shared";
import Loader from "./Loader";
import Glow from "./Glow";
import Header from "./Header";
import Hero from "./Hero";
import About from "./About";
import Skills from "./Skills";
import Projects from "./Projects";
import Certificates from "./Certificates";
import Journey from "./Journey";
import Contact from "./Contact";

gsap.registerPlugin(ScrollTrigger);

const PLACE = "scroll-place"; // where the visitor was, so a refresh returns there

/** What every jump inside the page needs: the one scroller, and how fast it is moving now. */
type Scroller = { lenis: Lenis; calm: boolean; speed: number; to: (y: number) => void };

/** Where a link to a section stops: some look best a little way in. */
const landing = (el: HTMLElement) => el.offsetTop + (Number((upright() && el.dataset.insetTall) || el.dataset.inset || 0) * innerHeight) / 100;

export default function Portfolio() {
  const stage = useRef<HTMLDivElement>(null);
  const scroller = useRef<Scroller | null>(null);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Read before the page moves: a section in the address, or the place before a refresh.
    const asked = document.getElementById(location.hash.slice(1));
    const kind = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    let place: number | null = null;
    try {
      if (kind === "reload" || kind === "back_forward") place = Number(sessionStorage.getItem(PLACE)) || null;
    } catch { /* storage can be blocked */ }
    history.scrollRestoration = "manual";
    scrollTo(0, 0);
    const engine = new Character(stage.current!);
    current.character = engine;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const l = new Lenis({ lerp: 0.1, smoothWheel: !calm, syncTouch: false });
    // Every click travels through here. The start picks up the current speed, so a click in the
    // middle of a scroll bends the movement instead of restarting it; the end settles gently.
    const self: Scroller = {
      lenis: l, calm, speed: 0,
      to(y) {
        const goal = Math.min(map.max, Math.max(0, y));
        const way = goal - l.scroll;
        if (Math.abs(way) < 2) return;
        if (calm) return l.scrollTo(goal, { immediate: true, force: true });
        const duration = Math.min(3.4, 1.1 + (Math.abs(way) / innerHeight) * 0.2);
        const push = Math.min(2.5, Math.max(-1, (self.speed * duration) / way));
        // Speed and acceleration both start and end at zero (or at the speed the page already had).
        const easing = (t: number) => (t >= 1 ? 1 : t ** 3 * (10 - 15 * t + 6 * t * t) + push * t * (1 - t) ** 3 * (1 + 3 * t));
        travelling = Math.abs(way) > innerHeight * 1.5 ? 1 : 0;
        if (travelling) document.documentElement.classList.add("travelling");
        l.scrollTo(goal, { duration, easing });
      },
    };
    scroller.current = self;
    l.stop();
    l.on("scroll", ScrollTrigger.update);

    let live = false;
    let travelling = 0; // seconds since a long jump began, 0 when there is none
    const map = new PageMap();
    const measure = () => map.measure();
    // l.scroll, not scrollY: reading the DOM here would force a layout on every refresh.
    let clock = 0;
    const tick = (_: number, elapsed: number) => {
      // When the browser stalls, carry on from the same spot instead of leaping to catch up.
      const delta = Math.min(elapsed, 34);
      const before = l.scroll;
      clock += delta;
      l.raf(clock); // moves the page and, in the same call, every scroll animation
      if (!live) return;
      self.speed = delta > 0 ? ((l.scroll - before) / delta) * 1000 : 0;
      if (travelling && (travelling += delta / 1000) > 1.4 && Math.abs(self.speed) < innerHeight * 0.6) {
        travelling = 0;
        document.documentElement.classList.remove("travelling");
      }
      engine.tick(map.progress(l.scroll), delta / 1000);
    };
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(tick);

    const onResize = () => {
      measure();
      engine.resize(document.documentElement.clientWidth);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !calm) engine.cursor = (e.clientX / innerWidth - 0.5) * 3.6;
    };
    const onLeave = () => (engine.cursor = 0);
    addEventListener("resize", onResize);
    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    // Late fonts or a new layout move the sections: measure again, then realign the animations.
    let height = 0, later = 0;
    const ro = new ResizeObserver(() => {
      measure();
      if (live && Math.abs(document.body.offsetHeight - height) > 1) {
        clearTimeout(later);
        later = window.setTimeout(() => ScrollTrigger.refresh(), 200);
      }
      height = document.body.offsetHeight;
    });
    ro.observe(document.body);

    const remember = () => {
      try {
        if (live) sessionStorage.setItem(PLACE, String(l.scroll / innerHeight));
      } catch { /* storage can be blocked */ }
    };
    // Browser back and forward travel like a click does.
    const onPop = (e: PopStateEvent) => {
      const saved = (e.state as { place?: number } | null)?.place;
      const el = document.getElementById(location.hash.slice(1));
      self.to(saved !== undefined ? saved * innerHeight : el ? landing(el) : 0);
    };
    addEventListener("pagehide", remember);
    addEventListener("popstate", onPop);

    let gone = false;
    const painted = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    // The first paint of each glass or 3D layer makes the GPU compile shaders, which
    // costs 100-250 ms. Paint every section once under the loader so scrolling never does.
    const start = () => Math.min(map.max, place !== null ? place * innerHeight : asked ? landing(asked) : 0);
    let loaded = false, got = 0, warmed = 0;
    const show = () => !gone && setProgress((p) => Math.max(p, Math.floor((got * 0.9 + warmed * 0.1) * 100) / 100));
    const warmUp = async () => {
      // A slow font must not keep the page closed; it swaps in when it arrives.
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
      if (gone) return;
      measure();
      ScrollTrigger.refresh();
      // How far into each section, in screens, a new kind of glass or 3D layer first shows.
      const seen = { hero: [0.6, 1.5], about: [0.4, 0.7, 1, 1.6, 2, 2.3, 2.7], skills: [0, 0.4, 0.7, 1.4, 1.8, 2.05], projects: [0.1, 0.9, 2.4, 3.6], certificates: [-0.45, -0.2, 0.05, 0.3, 0.5, 0.7, 1.1, 1.5], experience: [-0.25, 0.1, 1.2, 2.6], contact: [-0.05, 0.3] };
      const stops = Object.entries(seen).flatMap(([id, at]) => at.map((s) => document.getElementById(id)!.offsetTop + s * innerHeight));
      // Runs while the frames download. Wide screens finish it, because their blur is what costs;
      // phones have no blur and open as soon as the frames are there.
      const least = performance.now() + (upright() ? 0 : 4500);
      for (let i = 0; i < stops.length && !gone; i++) {
        if (loaded && performance.now() > least) break;
        l.scrollTo(Math.min(map.max, stops[i]), { immediate: true, force: true });
        ScrollTrigger.update();
        await painted();
        warmed = (i + 1) / stops.length;
        show();
      }
    };
    measure();
    const frames = engine.load((p) => { got = p; show(); }, map.progress(start())).then(() => { loaded = true; });
    Promise.all([frames, warmUp().catch(() => {})]) // preparing is optional and never blocks opening
      .then(async () => {
        if (gone) return;
        measure();
        l.scrollTo(start(), { immediate: true, force: true });
        ScrollTrigger.update();
        engine.tick(map.progress(l.scroll), 0); // in its pose before the loader lifts
        setProgress(1);
        await painted();
        if (gone) return;
        live = true;
        l.start();
        setOpen(true);
        ScrollTrigger.refresh();
      })
      .catch(() => !gone && setError(true));

    return () => {
      gone = true;
      gsap.ticker.remove(tick);
      clearTimeout(later);
      removeEventListener("pagehide", remember);
      removeEventListener("popstate", onPop);
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      l.destroy();
      engine.destroy();
      current.character = null;
      scroller.current = null;
      document.documentElement.classList.remove("travelling");
    };
  }, []);

  const go = useCallback((id: string) => {
    const el = document.getElementById(id);
    const s = scroller.current;
    if (!el || !s) return;
    const to = landing(el);
    el.focus({ preventScroll: true }); // keyboard users continue from the section they chose
    history.replaceState({ ...history.state, place: s.lenis.scroll / innerHeight }, "");
    if (location.hash !== `#${id}`) history.pushState({ place: to / innerHeight }, "", `#${id}`);
    s.to(to);
  }, []);

  // The counter updates 100 times; the page beneath must not re-render with it.
  const page = useMemo(() => (
    <div className="page" inert={!open}>
      <Header go={go} />
      <main>
        <Hero open={open} go={go} />
        <About />
        <Skills />
        <Projects />
        <Certificates />
        <Journey />
        <Contact />
      </main>
    </div>
  ), [open, go]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{!open && <Loader key="loader" progress={progress} error={error} />}</AnimatePresence>
      <Glow />
      <div id="behind" aria-hidden />
      <div ref={stage} aria-hidden />
      {page}
    </MotionConfig>
  );
}
