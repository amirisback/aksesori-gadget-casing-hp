"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPixelEvent } from "@/lib/pixel";

export function PixelTracker() {
  const pathname = usePathname();

  useEffect(() => {
    trackPixelEvent("PageView", {
      contentName: pathname || "/",
    });
  }, [pathname]);

  return null;
}
