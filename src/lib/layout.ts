import { ANNOTATIONS } from "@/config/annotations";
import { SEQUENCE } from "@/config/sequence";

export type Fit = { scale: number; dx: number; dy: number; dw: number; dh: number };

export type LabelLayout = {
  placement: "below" | "above";
  anchorX: number;
  anchorY: number;
  lineY: number;
  /** x where the leader line starts (inner edge of the text block). */
  edgeX: number;
  width: number;
  path: string;
};

export type Layout = {
  mode: "wide" | "narrow";
  vw: number;
  vh: number;
  fit: Fit;
  /** Horizontal offset of the canvas in the hero state (wide only). */
  heroShift: number;
  heroWidth: number;
  heroPad: number;
  labels: LabelLayout[];
};

const S = SEQUENCE.safeArea;
const WIDE = { padX: 0.96, padY: 0.82, focusY: 0.52 };
const NARROW = { padX: 0.98, padY: 0.6, focusY: 0.57 };
export const LABEL_GAP = 12;
const LABEL = { margin: 24, minWidth: 168, maxWidth: 290, edgeInset: 0.02 };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Cover-style fit that never crops the product: scale up as far as `cover`
 * would, but stop once the safe area would leave the viewport.
 */
function fitImage(vw: number, vh: number, iw: number, ih: number, o: typeof WIDE): Fit {
  const safeW = (S.x1 - S.x0) * iw;
  const safeH = (S.y1 - S.y0) * ih;
  const cover = Math.max(vw / iw, vh / ih);
  const safe = Math.min((vw * o.padX) / safeW, (vh * o.padY) / safeH);
  const scale = Math.min(cover, safe);
  const dw = iw * scale;
  const dh = ih * scale;
  let dx = vw / 2 - ((S.x0 + S.x1) / 2) * dw;
  let dy = vh * o.focusY - ((S.y0 + S.y1) / 2) * dh;
  if (dw >= vw) dx = clamp(dx, vw - dw, 0);
  if (dh >= vh) dy = clamp(dy, vh - dh, 0);
  return { scale, dx, dy, dw, dh };
}

export function computeLayout(vw: number, vh: number, iw: number, ih: number): Layout {
  if (vw / vh >= 1.15) {
    const fit = fitImage(vw, vh, iw, ih, WIDE);
    const leftEdge = fit.dx + LABEL.edgeInset * fit.dw;
    const rightEdge = fit.dx + (1 - LABEL.edgeInset) * fit.dw;
    const room = Math.min(leftEdge, vw - rightEdge) - LABEL_GAP - LABEL.margin;

    if (room >= LABEL.minWidth) {
      const width = Math.min(LABEL.maxWidth, room);
      const heroShift = Math.round(vw * 0.14);
      const heroPad = Math.max(32, vw * 0.045);
      const productLeft = fit.dx + heroShift + 0.09 * fit.dw;
      const labels = ANNOTATIONS.map((a) => {
        const anchorX = fit.dx + a.anchor.x * fit.dw;
        const anchorY = fit.dy + a.anchor.y * fit.dh;
        const lineY = fit.dy + a.labelY * fit.dh;
        const edgeX = a.side === "left" ? leftEdge : rightEdge;
        return {
          placement: a.labelY < 0.5 ? "below" : "above",
          anchorX,
          anchorY,
          lineY,
          edgeX,
          width,
          path: `M ${edgeX.toFixed(1)} ${lineY.toFixed(1)} H ${anchorX.toFixed(1)} V ${anchorY.toFixed(1)}`,
        } satisfies LabelLayout;
      });
      return {
        mode: "wide",
        vw,
        vh,
        fit,
        heroShift,
        heroPad,
        heroWidth: Math.max(260, productLeft - heroPad - 24),
        labels,
      };
    }
  }

  const fit = fitImage(vw, vh, iw, ih, NARROW);
  const labels = ANNOTATIONS.map((a) => ({
    placement: "below" as const,
    anchorX: fit.dx + a.anchor.x * fit.dw,
    anchorY: fit.dy + a.anchor.y * fit.dh,
    lineY: 0,
    edgeX: 0,
    width: 0,
    path: "",
  }));
  return { mode: "narrow", vw, vh, fit, heroShift: 0, heroPad: 24, heroWidth: vw, labels };
}
