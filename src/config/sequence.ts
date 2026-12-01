export type FrameSetName = "desktop" | "mobile";

export const SEQUENCE = {
  /** Number of frames in each set (frame_0001 … frame_0100). */
  frameCount: 100,
  sets: {
    desktop: { dir: "/frames/desktop", width: 784, height: 1044 },
    mobile: { dir: "/frames/mobile", width: 640, height: 852 },
  },
  /** Viewports narrower than this (CSS px) load the mobile set. */
  mobileBreakpoint: 768,
  /** Scroll distance (in vh) over which frame 1 → last frame plays. */
  scrollLengthVh: 400,
  /** Edge colour of frame_0001, measured at build time. Replaced at runtime by sampling the frame. */
  fallbackBg: "#dedede",
  /**
   * Box (0–1 image coords) that contains the headphones in every frame.
   * The canvas uses cover-style scaling but never crops this box.
   */
  safeArea: { x0: 0.02, y0: 0.06, x1: 0.985, y1: 0.87 },
  maxDpr: 2,
  concurrency: 6,
} as const;

/** Set at build time for GitHub Pages project sites (e.g. "/repo-name"). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function framePath(set: FrameSetName, index: number) {
  return `${BASE_PATH}${SEQUENCE.sets[set].dir}/frame_${String(index + 1).padStart(4, "0")}.webp`;
}
