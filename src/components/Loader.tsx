"use client";
import { motion } from "framer-motion";

export default function Loader({ progress, error }: { progress: number; error: boolean }) {
  const pct = Math.floor(progress * 100);
  return (
    <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}>
      {error ? (
        <button className="btn glass" onClick={() => location.reload()}>Loading stopped. Try again</button>
      ) : (
        <motion.div
          className="loader-num"
          role="progressbar"
          aria-label="Loading"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          exit={{ scale: 1.15 }}
          transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}
        >
          <span className="loader-ghost">{pct}%</span>
          <span className="loader-fill" style={{ clipPath: `inset(${100 - progress * 100}% 0 0 0)` }} aria-hidden>{pct}%</span>
        </motion.div>
      )}
    </motion.div>
  );
}
