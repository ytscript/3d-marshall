"use client";

import { useEffect, useRef, useState } from "react";
import { ANNOTATIONS } from "@/config/annotations";
import { SEQUENCE, framePath, type FrameSetName } from "@/config/sequence";
import { site } from "@/config/site";
import { FrameSequence, parseColor, sampleEdgeColor } from "@/lib/frame-sequence";
import { gsap } from "@/lib/gsap";
import { computeLayout, LABEL_GAP, type Layout } from "@/lib/layout";
import { applyPageBackground, usePrefersReducedMotion } from "@/lib/client";
import { emitFrame } from "@/lib/frame-counter";
import { cn } from "@/lib/utils";
import StaticShowcase from "./StaticShowcase";

export default function HeadphoneSequence() {
  const reduced = usePrefersReducedMotion();
  return reduced ? <StaticShowcase /> : <ScrollSequence />;
}

function ScrollSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroInnerRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const markRefs = useRef<(SVGGElement | null)[]>([]);
  const engineRef = useRef<FrameSequence | null>(null);
  const layoutRef = useRef<Layout | null>(null);

  const [layout, setLayout] = useState<Layout | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Frame loading, canvas sizing and the intro reveal.
  useEffect(() => {
    const canvas = canvasRef.current!;
    const stage = stageRef.current!;
    const setName: FrameSetName = window.innerWidth < SEQUENCE.mobileBreakpoint ? "mobile" : "desktop";
    const set = SEQUENCE.sets[setName];
    const cssBg = getComputedStyle(document.documentElement).getPropertyValue("--bg");

    const engine = new FrameSequence(canvas, {
      count: SEQUENCE.frameCount,
      src: (i) => framePath(setName, i),
      concurrency: SEQUENCE.concurrency,
      bg: parseColor(cssBg) ?? parseColor(SEQUENCE.fallbackBg)!,
      onFirstFrame: (img) => {
        const bg = img && sampleEdgeColor(img);
        if (bg) {
          applyPageBackground(bg);
          engine.setBackground(bg);
        }
        gsap.to(canvasWrapRef.current, { autoAlpha: 1, duration: 1.2, ease: "power2.out" });
        gsap.fromTo(
          heroInnerRef.current!.children,
          { autoAlpha: 0, y: 28 },
          { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.09, ease: "expo.out", delay: 0.1 },
        );
      },
      onProgress: (done, total) => {
        const p = done / total;
        if (pctRef.current) pctRef.current.textContent = `%${Math.round(p * 100)}`;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      },
      onComplete: () => setLoaded(true),
      onFrame: emitFrame,
    });
    engineRef.current = engine;
    gsap.ticker.add(engine.tick);

    const measure = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      const next = computeLayout(w, h, set.width, set.height);
      layoutRef.current = next;
      engine.resize(w, h, Math.min(window.devicePixelRatio || 1, SEQUENCE.maxDpr), next.fit);
      setLayout(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    engine.load();

    return () => {
      ro.disconnect();
      gsap.ticker.remove(engine.tick);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Scroll → frame, hero exit and annotation choreography.
  const ready = layout !== null;
  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      const proxy = { frame: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          // Numeric scrub: the frame value glides toward the scroll position.
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        proxy,
        {
          frame: SEQUENCE.frameCount - 1,
          duration: 1,
          onUpdate: () => engineRef.current?.setFrame(proxy.frame),
        },
        0,
      );
      tl.fromTo(
        canvasWrapRef.current,
        { x: () => layoutRef.current?.heroShift ?? 0 },
        { x: 0, duration: 0.16, ease: "power2.inOut" },
        0,
      );
      tl.to(heroRef.current, { autoAlpha: 0, y: -48, duration: 0.09, ease: "power1.in" }, 0.005);
      tl.to(cueRef.current, { autoAlpha: 0, duration: 0.03 }, 0);

      const IN = 0.05;
      const HOLD = 0.1;
      const OUT = 0.05;
      ANNOTATIONS.forEach((a, i) => {
        const label = labelRefs.current[i];
        const mark = markRefs.current[i];
        if (!label || !mark) return;
        const path = mark.querySelector("path");
        const dot = mark.querySelector("[data-dot]");
        const tIn = Math.max(0.001, a.at - IN);

        tl.fromTo(label, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: IN, ease: "power2.out" }, tIn);
        tl.fromTo(mark, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, tIn);
        if (path) {
          tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: IN * 1.3, ease: "power1.inOut" }, tIn);
        }
        if (dot) {
          tl.fromTo(
            dot,
            { scale: 0, transformOrigin: "50% 50%" },
            { scale: 1, duration: 0.025, ease: "back.out(3)" },
            tIn + IN * 0.8,
          );
        }
        // The timeline must end at exactly 1, so the last block simply stays.
        if (a.at + HOLD + OUT <= 1) {
          tl.to(label, { autoAlpha: 0, y: -12, duration: OUT, ease: "power1.in" }, a.at + HOLD);
          tl.to(mark, { autoAlpha: 0, duration: OUT, ease: "power1.in" }, a.at + HOLD);
        }
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [ready]);

  const wide = layout?.mode === "wide";

  return (
    <section
      ref={sectionRef}
      id="overview"
      aria-label={`${site.brand} — ürün animasyonu`}
      className="relative"
      style={{ height: `calc(100svh + ${SEQUENCE.scrollLengthVh}vh)` }}
    >
      <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden">
        <div ref={canvasWrapRef} className="invisible absolute inset-0 opacity-0 will-change-transform">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`${site.brand} kulaklık, parçalarına ayrılırken`}
            className="block h-full w-full"
          />
        </div>

        {/* Leader lines + part markers */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full text-ink"
          viewBox={layout ? `0 0 ${layout.vw} ${layout.vh}` : undefined}
        >
          {ANNOTATIONS.map((a, i) => {
            const L = layout?.labels[i];
            return (
              <g key={a.id} ref={(el) => void (markRefs.current[i] = el)} className="invisible opacity-0">
                <path
                  d={wide && L ? L.path : ""}
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity={0.45}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
                {L && (
                  <g data-dot>
                    <circle cx={L.anchorX} cy={L.anchorY} r={9} fill="none" stroke="currentColor" strokeOpacity={0.3} className="marker-pulse" />
                    <circle cx={L.anchorX} cy={L.anchorY} r={3.5} className="fill-brass" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Annotation text blocks */}
        {ANNOTATIONS.map((a, i) => {
          const L = layout?.labels[i];
          const index = String(i + 1).padStart(2, "0");
          let style: React.CSSProperties | undefined;
          if (layout && L && wide) {
            style = {
              width: L.width,
              ...(a.side === "left" ? { right: layout.vw - (L.edgeX - LABEL_GAP) } : { left: L.edgeX + LABEL_GAP }),
              ...(L.placement === "below" ? { top: L.lineY - 8 } : { bottom: layout.vh - L.lineY - 8 }),
            };
          }
          return (
            <div
              key={a.id}
              ref={(el) => void (labelRefs.current[i] = el)}
              style={style}
              className={cn(
                "invisible absolute flex flex-col opacity-0",
                wide
                  ? a.side === "left"
                    ? "items-end text-right"
                    : "items-start text-left"
                  : "inset-x-0 bottom-[calc(var(--frame-b)+1.25rem)] mx-auto max-w-[22rem] items-center px-6 text-center",
              )}
            >
              <span
                className={cn(
                  "label-mono flex h-4 items-center text-ink-soft",
                  wide && L?.placement === "above" ? "order-last mt-4" : "mb-3",
                )}
              >
                {index}
              </span>
              <h3 className="text-[clamp(1.05rem,1.35vw,1.35rem)] leading-tight font-medium tracking-[-0.02em] text-balance">
                {a.title}
              </h3>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-pretty text-ink-soft">{a.body}</p>
            </div>
          );
        })}

        {/* Hero copy */}
        <div
          ref={heroRef}
          className={cn("pointer-events-none absolute inset-0 flex", wide ? "items-center" : "justify-center")}
        >
          <div
            ref={heroInnerRef}
            data-intro
            className={wide ? "" : "mt-[calc(var(--frame-t)+3.5rem+3svh)] px-6 text-center"}
            style={wide && layout ? { paddingLeft: layout.heroPad, maxWidth: layout.heroPad + layout.heroWidth } : undefined}
          >
            <p className="label-mono text-ink-soft">{site.hero.eyebrow}</p>
            <h1 className={cn("mt-4 leading-[0.82] font-semibold tracking-[-0.065em]", wide ? "hero-title-wide" : "hero-title-narrow")}>
              {site.brand}
            </h1>
            <p className="mt-5 text-[clamp(1.2rem,2vw,2rem)] leading-snug font-medium tracking-[-0.025em] text-balance">
              {site.hero.tagline}
            </p>
            <p className="mt-3 text-sm text-ink-soft [@media(max-height:700px)]:hidden">{site.hero.sub}</p>
          </div>
        </div>

        {/* Preloader → scroll cue */}
        <div
          ref={cueRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-[calc(var(--frame-b)+1rem)]"
        >
          <div className="relative h-14 w-56">
            <div
              aria-live="polite"
              className={cn(
                "absolute inset-0 flex flex-col items-center justify-end gap-3 transition-opacity duration-700",
                loaded ? "opacity-0" : "opacity-100",
              )}
            >
              <span className="label-mono text-ink-soft">
                Yükleniyor <span ref={pctRef} className="tabular-nums text-ink">%0</span>
              </span>
              <span className="block h-px w-32 overflow-hidden bg-line">
                <span ref={barRef} className="block h-full w-full origin-left scale-x-0 bg-ink transition-transform duration-300" />
              </span>
            </div>
            <div
              className={cn(
                "absolute inset-0 flex flex-col items-center justify-end gap-3 transition-opacity delay-300 duration-1000",
                loaded ? "opacity-100" : "opacity-0",
              )}
            >
              <span className="label-mono text-ink-soft">Keşfetmek için kaydır</span>
              <span className="relative block h-8 w-px overflow-hidden bg-line">
                <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-ink" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
