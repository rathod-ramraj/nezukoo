"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { GridBackground } from "@/components/ui/GridBackground";

type Beat = { word: string; title: string; body: string; href?: string };

const H = 84;
const GAP = 8;
const SLOTS = 3;
const LAST = SLOTS - 1;
const WALLPAPER =
  "radial-gradient(120% 70% at 15% 0%, #5d0ad1 0%, transparent 60%), radial-gradient(100% 60% at 100% 100%, #2a0bd6 0%, transparent 55%), #07001a";

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

// rel = how many notifications arrived after this one (negative while it is still arriving).
function Card({ k, i, beat }: { k: MotionValue<number>; i: number; beat: Beat }) {
  const rel = useTransform(k, (v) => v - i);
  const y = useTransform(rel, (r) =>
    r < 0 ? r * 36 : r <= LAST ? r * (H + GAP) : LAST * (H + GAP) + Math.min(r - LAST, 2) * 10,
  );
  const scale = useTransform(rel, (r) =>
    r < 0 ? 0.94 + 0.06 * Math.max(0, 1 + r) : r <= LAST ? 1 : 1 - Math.min(r - LAST, 2) * 0.05,
  );
  const opacity = useTransform(rel, (r) => {
    if (r <= -1) return 0;
    if (r < 0) return 1 + r;
    if (r <= LAST) return 1;
    if (r <= LAST + 2) return 1 - (r - LAST) * 0.35;
    if (r <= LAST + 3) return 0.3 * (LAST + 3 - r);
    return 0;
  });
  const content = useTransform(rel, (r) => (r <= LAST ? 1 : Math.max(0, 1 - (r - LAST) * 3)));
  const time = useTransform(rel, (r) => (r < 0.5 ? "now" : `${Math.round(r)}m ago`));
  const Title = i === 0 ? "h1" : "h2";

  const body = (
    <div
      className={
        "flex h-[84px] gap-3 rounded-[22px] border p-3 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150 " +
        (beat.href
          ? "border-accent/70 bg-[#2a0f5c]/85 shadow-[0_0_45px_rgba(93,10,209,0.65)]"
          : "border-white/10 bg-[#1b1233]/80")
      }
    >
      <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-black">
        <Image src="/logo.png" alt="" width={24} height={24} />
      </div>
      <motion.div style={{ opacity: content }} className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <Title className="truncate text-[14px] font-semibold leading-tight text-white">{beat.title}</Title>
          <motion.span className="shrink-0 text-[12px] text-white/55">{time}</motion.span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-[13px] leading-[1.3] text-white/80">{beat.body}</p>
      </motion.div>
    </div>
  );

  return (
    <motion.div style={{ y, scale, opacity, zIndex: i }} className="absolute inset-x-0 top-0 origin-top">
      {beat.href ? (
        <Link href={beat.href} className="block transition active:scale-[0.98]">
          {body}
        </Link>
      ) : (
        body
      )}
    </motion.div>
  );
}

function Word({ k, i, word }: { k: MotionValue<number>; i: number; word: string }) {
  const opacity = useTransform(k, (v) => Math.max(0, 1 - Math.abs(v - i) * 1.6));
  const y = useTransform(k, (v) => (i - v) * 60);
  return (
    <motion.span
      aria-hidden
      style={{ opacity, y }}
      className="absolute left-0 top-0 select-none bg-gradient-to-b from-white to-white/45 bg-clip-text text-[10.5vw] font-semibold leading-[1.1] tracking-[-0.05em] text-transparent"
    >
      {word}
      <span className="text-accent">.</span>
    </motion.span>
  );
}

export default function LockStory({ delivered }: { delivered: number }) {
  const ref = useRef<HTMLElement>(null);
  const now = useClock();

  const beats: Beat[] = [
    {
      word: "hello",
      title: "Push notifications that just show up.",
      body: "Hi, I'm Nezuko. Keep scrolling and I'll explain myself, one notification at a time.",
    },
    { word: "private", title: "No email. No password.", body: "Your whole account is a 16-digit code. Nothing to leak, nothing to sell." },
    { word: "tiny", title: "One script tag.", body: "Paste it before </body>. The service worker sets itself up." },
    { word: "clean", title: "Zero trackers.", body: "The embed registers push and nothing else. No analytics, no fingerprinting, no cookies." },
    { word: "locked", title: "Locked to your site.", body: "Subscriptions only work on the origin that created them. Nobody else can send as you." },
    { word: "yours", title: "Self-host it if you like.", body: "Run Nezuko on your own VPS. Your data never touches ours." },
  ];
  if (delivered > 0) {
    beats.push({
      word: "proven",
      title: `${delivered.toLocaleString("en-US")} delivered.`,
      body: `That's how many pushes Nezuko has landed so far. You just read ${beats.length} more.`,
    });
  }
  beats.push({
    word: "now",
    title: "Your turn.",
    body: "Tap here to generate your code. No card, no email, under 30 seconds.",
    href: "/auth?tab=signup",
  });

  const N = beats.length;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const k = useTransform(p, (v) => {
    let s = 0;
    for (let i = 1; i < N; i++) s += Math.min(1, Math.max(0, (v - (i / (N - 1)) * 0.88) / 0.05));
    return s;
  });
  const ks = useSpring(k, { stiffness: 220, damping: 20, mass: 0.7 });
  const hint = useTransform(p, (v) => Math.max(0, 1 - v / 0.04));

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true });
    return () => lenis.destroy();
  }, []);

  return (
    <section ref={ref} style={{ height: `${(N - 1) * 55 + 100}svh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <GridBackground className="[mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[58%] items-center pl-[7vw] lg:flex">
          <div className="relative h-[12vw] w-full">
          {beats.map((b, i) => (
            <Word key={b.word} k={ks} i={i} word={b.word} />
          ))}
            <div className="absolute left-0 top-full mt-6 max-w-md space-y-3">
              <p className="text-xl font-semibold tracking-tight text-white">
                Nezuko Web Push{" "}
                <span className="italic text-accent"> notifications, simplified.</span>
              </p>
              <p className="text-base leading-relaxed text-white/70">
                Drop one line of JS on your site. Send privacy-focused web push notifications with Nezuko. Zero trackers, no email required, passwordless authentication.
              </p>
              <p className="text-xs tracking-wide text-muted">
                Free. Self-hostable. Privacy-focused web push notification service.
              </p>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 lg:inset-auto lg:left-[70%] lg:top-[calc(50%+28px)] lg:aspect-[9/19.5] lg:h-[min(780px,calc(100svh-110px))] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-[58px] lg:bg-[#0b0b0b] lg:p-[11px] lg:shadow-[0_80px_160px_-40px_rgba(93,10,209,0.7)] lg:ring-1 lg:ring-white/15">
          <div className="relative flex h-full flex-col overflow-hidden lg:rounded-[48px]">
            <div aria-hidden className="absolute inset-0 hidden lg:block" style={{ background: WALLPAPER }} />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/55 lg:hidden" />
            <div aria-hidden className="relative mx-auto mt-3 hidden h-[30px] w-[108px] rounded-full bg-black lg:block" />

            <div className="relative pt-[76px] text-center lg:pt-7">
              <div className="text-[15px] font-medium text-white/85" suppressHydrationWarning>
                {now ? now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : " "}
              </div>
              <div className="text-[84px] font-semibold leading-none tracking-[-0.03em] text-white/95 tabular-nums lg:text-[72px]" suppressHydrationWarning>
                {now ? now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false }) : "9:41"}
              </div>
            </div>

            <div className="relative mt-6 flex-1">
              <div className="relative mx-3 sm:mx-auto sm:max-w-[400px] lg:mx-3 lg:max-w-none">
                {beats.map((b, i) => (
                  <Card key={b.word} k={ks} i={i} beat={b} />
                ))}
              </div>
            </div>

            <div aria-hidden className="relative flex items-center justify-between px-10 pb-8 lg:px-8 lg:pb-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/35 backdrop-blur">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5 text-white/90">
                  <path d="M8 2h8v4l-2 3v13h-4V9L8 6z" strokeLinejoin="round" />
                  <path d="M12 12v2" strokeLinecap="round" />
                </svg>
              </span>
              <motion.span style={{ opacity: hint }} className="text-[12px] font-medium text-white/75">
                Scroll for more
              </motion.span>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/35 backdrop-blur">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5 text-white/90">
                  <path d="M3 8h4l2-3h6l2 3h4v11H3z" strokeLinejoin="round" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
              </span>
            </div>
            <div aria-hidden className="relative mx-auto mb-2 hidden h-[5px] w-32 rounded-full bg-white/80 lg:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
