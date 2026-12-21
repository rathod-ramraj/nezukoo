"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useMotionValue, useTransform, motion } from "framer-motion";

const fmt = (n: number) => {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n < 10_000_000 ? 1 : 0).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(n < 10_000 ? 1 : 0).replace(/\.0$/, "") + "k";
  return Math.round(n).toLocaleString("en-US");
};

function Big({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const mv = useMotionValue(0);
  const text = useTransform(mv, fmt);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, { duration: 1.8, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [inView, value, mv]);
  return (
    <div ref={ref} className="flex flex-col items-center gap-2">
      <motion.span className="bg-gradient-to-b from-white to-white/40 bg-clip-text text-5xl font-semibold tabular-nums tracking-[-0.04em] text-transparent sm:text-7xl">
        {text}
      </motion.span>
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">{label}</span>
    </div>
  );
}

export default function BigNumbers({
  delivered,
  subscribers,
  sites,
  accounts,
}: {
  delivered: number;
  subscribers: number;
  sites: number;
  accounts: number;
}) {
  if (delivered + subscribers + sites + accounts === 0) return null;
  const stats: [number, string][] = [
    [delivered, "delivered"],
    [subscribers, "devices listening"],
    [sites, "sites wired up"],
    [accounts, "accounts, no emails"],
  ];
  return (
    <section className="relative bg-gradient-to-b from-transparent via-accent/[0.06] to-transparent py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-[160px]" />
      <div className="relative mx-auto mb-12 max-w-6xl px-4 text-center sm:mb-16 sm:px-6">
        <div className="mb-3 text-xs uppercase tracking-[0.2em] text-accent">Trusted by builders</div>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          <span className="bg-gradient-to-b from-white to-white/45 bg-clip-text text-transparent">
            A small community, growing quietly
          </span>
          <span className="text-accent">.</span>
        </h2>
      </div>
      <div className="relative mx-auto grid max-w-5xl grid-cols-2 gap-x-6 gap-y-14 px-4 text-center sm:grid-cols-4 sm:px-6">
        {stats.map(([v, l]) => (
          <Big key={l} value={v} label={l} />
        ))}
      </div>
    </section>
  );
}
