"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  FLASH_SALE_CONFIG,
  getActiveFlashSaleEndTime,
  getCountdownParts,
} from "@/lib/accessories";

const emptySubscribe = () => () => {};

function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface FlashSaleBannerProps {
  compact?: boolean;
  showCta?: boolean;
}

export function FlashSaleBanner({
  compact = false,
  showCta = true,
}: FlashSaleBannerProps) {
  const isMounted = useIsMounted();
  const [nowMs, setNowMs] = useState<number>(() => 0);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const initId = window.setTimeout(tick, 0);
    const intervalId = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(intervalId);
    };
  }, []);

  const targetMs = isMounted && nowMs > 0 ? getActiveFlashSaleEndTime(nowMs) : 0;
  const countdown =
    isMounted && nowMs > 0
      ? getCountdownParts(targetMs, nowMs)
      : { hours: "--", minutes: "--", seconds: "--", isExpired: false };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-flash/25 bg-gradient-to-r from-rose-600 via-flash to-orange-600 text-flash-foreground shadow-sm ${
        compact ? "px-4 py-3" : "px-4 py-4 sm:px-6 sm:py-5"
      }`}
    >
      <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs">
            <svg
              className="h-5 w-5 text-yellow-200"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
            </svg>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p
                className={`font-extrabold tracking-tight ${
                  compact ? "text-sm sm:text-base" : "text-base sm:text-lg"
                }`}
              >
                {FLASH_SALE_CONFIG.title}
              </p>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                Live
              </span>
            </div>
            {!compact && (
              <p className="text-xs text-white/90 sm:text-sm">
                {FLASH_SALE_CONFIG.subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center gap-1.5"
            aria-label="Hitung mundur flash sale"
            aria-live="off"
          >
            <span className="hidden text-xs font-semibold text-white/90 sm:inline">
              Berakhir dalam
            </span>
            <span className="inline-flex min-w-[2.2rem] items-center justify-center rounded-lg bg-slate-950/85 px-2 py-1 font-mono text-sm font-bold tabular-nums text-white shadow-xs">
              {countdown.hours}
            </span>
            <span className="font-bold text-white">:</span>
            <span className="inline-flex min-w-[2.2rem] items-center justify-center rounded-lg bg-slate-950/85 px-2 py-1 font-mono text-sm font-bold tabular-nums text-white shadow-xs">
              {countdown.minutes}
            </span>
            <span className="font-bold text-white">:</span>
            <span className="inline-flex min-w-[2.2rem] items-center justify-center rounded-lg bg-slate-950/85 px-2 py-1 font-mono text-sm font-bold tabular-nums text-white shadow-xs">
              {countdown.seconds}
            </span>
          </div>

          {showCta && (
            <Link
              href="/flash-sale"
              className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-rose-700 transition-transform hover:scale-[1.02] hover:bg-rose-50 sm:text-sm"
            >
              <span>Lihat Semua</span>
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
