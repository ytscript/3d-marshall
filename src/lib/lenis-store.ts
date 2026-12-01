import type Lenis from "lenis";

let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

/** Smooth-scroll to an in-page hash, falling back to native scrolling. */
export function scrollToHash(hash: string) {
  const target = hash === "#overview" ? 0 : hash;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.4, offset: target === 0 ? 0 : -100 });
    return;
  }
  if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
  else document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
}
