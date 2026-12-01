"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

export function applyPageBackground([r, g, b]: [number, number, number]) {
  const color = `rgb(${r} ${g} ${b})`;
  document.documentElement.style.setProperty("--bg", color);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
}
