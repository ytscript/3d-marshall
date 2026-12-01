import type { Fit } from "./layout";

type RGB = [number, number, number];

type Options = {
  count: number;
  src: (index: number) => string;
  concurrency: number;
  bg: RGB;
  onFirstFrame?: (img: HTMLImageElement | null) => void;
  onProgress?: (done: number, total: number) => void;
  onComplete?: () => void;
  /** Called with the 1-based frame number whenever it changes. */
  onFrame?: (frame: number) => void;
};

/** Reads the background colour from the left/right edge pixels of a frame. */
export function sampleEdgeColor(img: HTMLImageElement): RGB | null {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  const y0 = Math.round(h * 0.35);
  const band = Math.round(h * 0.4);
  let r = 0, g = 0, b = 0, n = 0;
  for (const x of [1, w - 2]) {
    const d = ctx.getImageData(x, y0, 1, band).data;
    for (let k = 0; k < d.length; k += 4) {
      r += d[k];
      g += d[k + 1];
      b += d[k + 2];
      n++;
    }
  }
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}

export function parseColor(input: string): RGB | null {
  const hex = input.trim().match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const v = parseInt(hex[1], 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const rgb = input.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : null;
}

/** Loading order: frame 0, then coarse-to-fine so scrubbing works before everything is in. */
function strideOrder(n: number) {
  const seen = new Set<number>([0]);
  const order: number[] = [];
  for (let step = 16; step >= 1; step /= 2) {
    for (let i = 0; i < n; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
    if (!seen.has(n - 1)) {
      seen.add(n - 1);
      order.push(n - 1);
    }
  }
  return order;
}

/** Sub-frame resolution of the crossfade between neighbouring frames. */
const BLEND_STEPS = 32;

const EASED_STOPS: [number, number][] = [
  [0, 1],
  [0.2, 0.9],
  [0.45, 0.55],
  [0.7, 0.2],
  [1, 0],
];

export class FrameSequence {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly images: (HTMLImageElement | null)[];
  private target = 0;
  private drawnKey = -1;
  private shown = 0;
  private dirty = true;
  private done = 0;
  private destroyed = false;
  private w = 0;
  private h = 0;
  private fit: Fit | null = null;
  private bg: RGB;
  private feathers: { grad: CanvasGradient; rect: [number, number, number, number] }[] = [];

  constructor(private readonly canvas: HTMLCanvasElement, private readonly opts: Options) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    this.ctx = ctx;
    this.images = new Array(opts.count).fill(null);
    this.bg = opts.bg;
  }

  setBackground(bg: RGB) {
    this.bg = bg;
    this.buildFeathers();
    this.invalidate();
  }

  resize(cssW: number, cssH: number, dpr: number, fit: Fit) {
    this.w = cssW;
    this.h = cssH;
    this.fit = fit;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";
    this.buildFeathers();
    this.invalidate();
  }

  /** Fractional frame index; the gap between two frames is crossfaded. */
  setFrame(frame: number) {
    this.target = frame;
  }

  async load(only?: number) {
    const { count, concurrency } = this.opts;
    const first = only ?? 0;
    await this.loadFrame(first, true);
    if (this.destroyed) return;
    this.opts.onFirstFrame?.(this.images[first]);
    if (only !== undefined) {
      this.opts.onComplete?.();
      return;
    }
    const order = strideOrder(count);
    let cursor = 0;
    const worker = async () => {
      while (!this.destroyed && cursor < order.length) await this.loadFrame(order[cursor++]);
    };
    await Promise.all(Array.from({ length: concurrency }, worker));
    if (!this.destroyed) this.opts.onComplete?.();
  }

  destroy() {
    this.destroyed = true;
  }

  private async loadFrame(i: number, priority = false) {
    const img = new Image();
    img.decoding = "async";
    if (priority) img.setAttribute("fetchpriority", "high");
    img.src = this.opts.src(i);
    try {
      await img.decode();
      this.images[i] = img;
    } catch {
      if (img.complete && img.naturalWidth) this.images[i] = img;
    }
    if (this.destroyed) return;
    this.done++;
    this.opts.onProgress?.(this.done, this.opts.count);
    this.dirty = true; // a frame closer to the target may now be available
  }

  private invalidate() {
    this.dirty = true;
  }

  /** Closest loaded frame to the requested one. */
  private nearest(idx: number) {
    const n = this.images.length;
    for (let d = 0; d < n; d++) {
      if (idx - d >= 0 && this.images[idx - d]) return idx - d;
      if (idx + d < n && this.images[idx + d]) return idx + d;
    }
    return -1;
  }

  /**
   * Runs once per animation frame (driven by the GSAP ticker, which is
   * requestAnimationFrame-based). Draws frame ⌊f⌋ and blends ⌊f⌋+1 on top
   * with opacity = fractional part, so the image changes on every scroll tick
   * instead of jumping every ~36px.
   */
  tick = () => {
    if (!this.fit || this.destroyed) return;
    const n = this.images.length;
    const f = Math.min(n - 1, Math.max(0, this.target));
    const key = Math.round(f * BLEND_STEPS);
    if (key === this.drawnKey && !this.dirty) return; // never redraw an identical image
    const i0 = Math.floor(f);
    const base = this.nearest(i0);
    if (base < 0) return;
    const { ctx, fit } = this;
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgb(${this.bg.join(",")})`;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.drawImage(this.images[base]!, fit.dx, fit.dy, fit.dw, fit.dh);
    const t = f - i0;
    const next = this.images[i0 + 1];
    if (base === i0 && next && t >= 1 / BLEND_STEPS) {
      ctx.globalAlpha = t;
      ctx.drawImage(next, fit.dx, fit.dy, fit.dw, fit.dh);
      ctx.globalAlpha = 1;
    }
    for (const fe of this.feathers) {
      ctx.fillStyle = fe.grad;
      ctx.fillRect(...fe.rect);
    }
    this.drawnKey = key;
    this.dirty = false;
    const shown = Math.round(f) + 1;
    if (shown !== this.shown) {
      this.shown = shown;
      this.opts.onFrame?.(shown);
    }
  };

  /**
   * Gradients that dissolve the image edges (and the canvas top/bottom) into the
   * page background, so there is no visible boundary anywhere.
   */
  private buildFeathers() {
    const f = this.fit;
    if (!f || !this.w) return;
    const { ctx, w, h } = this;
    const [r, g, b] = this.bg;
    const make = (x0: number, y0: number, x1: number, y1: number) => {
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      for (const [stop, a] of EASED_STOPS) grad.addColorStop(stop, `rgba(${r},${g},${b},${a})`);
      return grad;
    };
    const fx = f.dw * 0.1;
    const fy = f.dh * 0.07;
    const right = f.dx + f.dw;
    const bottom = f.dy + f.dh;
    const list: typeof this.feathers = [];
    if (f.dx + fx > 0) list.push({ grad: make(f.dx, 0, f.dx + fx, 0), rect: [f.dx - 2, 0, fx + 2, h] });
    if (right - fx < w) list.push({ grad: make(right, 0, right - fx, 0), rect: [right - fx, 0, fx + 2, h] });
    if (f.dy + fy > 0) list.push({ grad: make(0, f.dy, 0, f.dy + fy), rect: [0, f.dy - 2, w, fy + 2] });
    if (bottom - fy < h) list.push({ grad: make(0, bottom, 0, bottom - fy), rect: [0, bottom - fy, w, fy + 2] });
    const edge = h * 0.06;
    list.push({ grad: make(0, 0, 0, edge), rect: [0, 0, w, edge] });
    list.push({ grad: make(0, h, 0, h - edge), rect: [0, h - edge, w, edge] });
    this.feathers = list;
  }
}
