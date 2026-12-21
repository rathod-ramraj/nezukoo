"use client";

import Image from "next/image";
import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

const track = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

function Glass({ tint, glowClass }: { tint: string; glowClass: string }) {
  return (
    <>
      <span aria-hidden className="absolute inset-0 rounded-[inherit] backdrop-blur-[14px] backdrop-brightness-[0.9] backdrop-saturate-[1.3]" />
      <span aria-hidden className={`absolute inset-0 rounded-[inherit] ${tint}`} />
      <span
        aria-hidden
        className="absolute inset-0 rounded-[inherit] shadow-[inset_1.5px_1.5px_0_rgba(255,255,255,0.45),inset_-1px_-1px_0_rgba(255,255,255,0.12),inset_0_0_18px_rgba(255,255,255,0.06)]"
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 [background:radial-gradient(160px_circle_at_var(--mx,30%)_var(--my,0%),rgba(255,255,255,0.18),transparent_70%)] ${glowClass}`}
      />
    </>
  );
}

function GlassLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      onPointerMove={track}
      className="group/btn relative isolate overflow-hidden rounded-full px-4 py-2 text-[13px] font-medium transition-transform duration-500 [transition-timing-function:cubic-bezier(0.3,1.6,0.4,1)] hover:scale-[1.05] active:scale-[0.96]"
    >
      <Glass tint="bg-gradient-to-br from-[#a373ff]/70 via-accent/50 to-accent/70" glowClass="group-hover/btn:opacity-100" />
      <span className="relative [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]">{children}</span>
    </Link>
  );
}

export default function GlassNav({ home = "/", actions, wide }: { home?: string; actions?: ReactNode; wide?: boolean }) {
  return (
    <nav
      onPointerMove={track}
      aria-label="Primary"
      className={`group/nav fixed inset-x-0 top-3 z-50 mx-auto flex ${wide ? "w-[min(976px,calc(100vw-24px))]" : "w-[min(760px,calc(100vw-24px))]"} items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 shadow-[0_10px_40px_rgba(0,0,0,0.35)]`}
    >
      <Glass tint="bg-gradient-to-br from-white/[0.14] via-black/[0.12] to-black/[0.2]" glowClass="group-hover/nav:opacity-100" />
      <Link href={home} className="relative flex items-center gap-2">
        <Image src="/logo.png" alt="Nezuko Web Push" width={24} height={24} priority />
        <span className="text-[17px] font-semibold tracking-tight">Nezuko</span>
      </Link>
      <div className="relative flex items-center gap-1.5">
        {actions ?? (
          <>
            <Link href="/auth?tab=signin" className="px-3 py-2 text-[13px] text-white/70 transition hover:text-white">
              Sign in
            </Link>
            <GlassLink href="/auth?tab=signup">Get a code</GlassLink>
          </>
        )}
      </div>
    </nav>
  );
}
