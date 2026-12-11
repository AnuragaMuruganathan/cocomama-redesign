"use client";
import { useEffect } from "react";

/**
 * Writes the real footer height into --footer-h so the last section + footer fill
 * exactly one screen. The height comes from the ResizeObserver entry, so no
 * layout read is forced while other scripts are measuring.
 */
export default function FooterFit() {
  useEffect(() => {
    const footer = document.getElementById("footer");
    if (!footer) return;
    const ro = new ResizeObserver(([entry]) => {
      const h = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      document.documentElement.style.setProperty("--footer-h", `${Math.round(h)}px`);
    });
    ro.observe(footer);
    return () => ro.disconnect();
  }, []);
  return null;
}
