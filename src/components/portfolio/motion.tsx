"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const spring = { stiffness: 220, damping: 22, mass: 0.6 };

/** Tilts toward the pointer in 3D and carries a soft light under it. Mouse only. */
export function TiltCard({ children, className, max = 9 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (reduced) return;
    rotateX.set((0.5 - y) * max);
    rotateY.set((x - 0.5) * max);
  };
  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn("tilt-card group relative", className)}
    >
      {children}
      <span aria-hidden className="tilt-light" />
    </motion.div>
  );
}

/** Pulls its child slightly toward the pointer. */
export function Magnetic({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={className}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r || reduced || e.pointerType !== "mouse") return;
        x.set((e.clientX - r.left - r.width / 2) * 0.22);
        y.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Headline whose letters swing up into place on load and lift near the pointer. */
export function LetterLine({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span className="block [perspective:700px]" aria-hidden>
      {text.split("").map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block origin-bottom"
          initial={{ opacity: 0, rotateX: -95, y: "0.35em" }}
          animate={{ opacity: 1, rotateX: 0, y: 0 }}
          transition={{ delay: delay + i * 0.045, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="letter">{ch}</span>
        </motion.span>
      ))}
    </span>
  );
}

function Word({ children, progress, range, strong }: { children: string; progress: MotionValue<number>; range: [number, number]; strong?: boolean }) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <motion.span style={{ opacity }} className={strong ? "text-primary" : undefined}>
      {children}{" "}
    </motion.span>
  );
}

/** Paragraph that lights up word by word as it is scrolled through. */
export function ScrollWords({ parts, className }: { parts: { text: string; strong?: boolean }[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = parts.flatMap((p) => p.text.split(" ").filter(Boolean).map((w) => ({ w, strong: p.strong })));
  return (
    <p ref={ref} className={className}>
      {words.map(({ w, strong }, i) => (
        <Word key={i} strong={strong} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 3) / words.length)]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

/** Endless band that speeds up and follows the scroll direction. Decorative. */
export function VelocityBand({ items, speed = 40, className }: { items: string[]; speed?: number; className?: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });

  useAnimationFrame((_, delta) => {
    const half = (ref.current?.scrollWidth ?? 0) / 2;
    if (reduced || !half) return;
    const v = velocity.get();
    const step = (speed * (1 + Math.min(Math.abs(v) / 350, 7)) * (v < -20 ? -1 : 1) * Math.min(delta, 50)) / 1000;
    x.set((((x.get() - step) % half) - half) % half);
  });

  return (
    <div className={cn("overflow-hidden", className)} aria-hidden>
      <motion.div ref={ref} style={{ x }} className="flex w-max whitespace-nowrap will-change-transform">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="title px-5 text-2xl md:text-4xl">{item}</span>
        ))}
      </motion.div>
    </div>
  );
}
