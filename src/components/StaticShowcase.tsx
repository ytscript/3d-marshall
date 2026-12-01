"use client";

import { useEffect, useRef } from "react";
import { ANNOTATIONS } from "@/config/annotations";
import { SEQUENCE, framePath } from "@/config/sequence";
import { site } from "@/config/site";
import { sampleEdgeColor } from "@/lib/frame-sequence";
import { applyPageBackground } from "@/lib/client";
import { emitFrame } from "@/lib/frame-counter";

/** prefers-reduced-motion: the fully exploded last frame, shown statically. */
export default function StaticShowcase() {
  const imgRef = useRef<HTMLImageElement>(null);
  const last = SEQUENCE.frameCount - 1;

  useEffect(() => {
    emitFrame(SEQUENCE.frameCount);
    const img = imgRef.current;
    if (!img) return;
    const apply = () => {
      const bg = sampleEdgeColor(img);
      if (bg) applyPageBackground(bg);
    };
    if (img.complete) apply();
    else img.addEventListener("load", apply, { once: true });
  }, []);

  return (
    <section id="overview" className="px-6 pt-[calc(var(--frame-t)+6rem)] pb-12 md:pt-[calc(var(--frame-t)+8rem)]">
      <div className="mx-auto max-w-4xl text-center">
        <p className="label-mono text-ink-soft">{site.hero.eyebrow}</p>
        <h1 className="hero-title-narrow mt-4 leading-[0.82] font-semibold tracking-[-0.065em] md:text-[8rem]">
          {site.brand}
        </h1>
        <p className="mt-5 text-[clamp(1.2rem,2vw,2rem)] font-medium tracking-[-0.025em]">{site.hero.tagline}</p>
        <p className="mt-3 text-sm text-ink-soft">{site.hero.sub}</p>
      </div>
      <picture>
        <source media={`(max-width: ${SEQUENCE.mobileBreakpoint - 1}px)`} srcSet={framePath("mobile", last)} />
        <img
          ref={imgRef}
          src={framePath("desktop", last)}
          alt={`${site.brand} kulaklığın parçalarına ayrılmış görünümü`}
          width={SEQUENCE.sets.desktop.width}
          height={SEQUENCE.sets.desktop.height}
          className="edge-fade mx-auto mt-6 h-auto w-full max-w-[640px]"
        />
      </picture>
      <ol className="mx-auto mt-6 grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {ANNOTATIONS.map((a, i) => (
          <li key={a.id} className="border-t border-line pt-5">
            <span className="label-mono text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-3 text-lg font-medium tracking-[-0.02em]">{a.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{a.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
