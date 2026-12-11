"use client";
import { useSyncExternalStore } from "react";

/** The spa chosen on the home page, shared by the map pins and the spa switcher. */
let active = 0;
const subs = new Set<() => void>();

export function setSpa(i: number) {
  if (i === active) return;
  active = i;
  subs.forEach((f) => f());
}

export function useSpa() {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => { subs.delete(f); }; },
    () => active,
    () => 0,
  );
}
