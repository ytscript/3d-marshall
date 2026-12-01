"use client";

import { useEffect, useRef } from "react";
import { SEQUENCE } from "@/config/sequence";
import { site } from "@/config/site";
import { onFrameChange } from "@/lib/frame-counter";

const pad = (n: number) => String(n).padStart(3, "0");

/**
 * Portfolio frame: the page sits in a mat of its own background colour,
 * with a hairline window and a live frame counter in the bottom band.
 */
export default function Frame() {
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      onFrameChange((n) => {
        if (counterRef.current) counterRef.current.textContent = pad(n);
      }),
    [],
  );

  return (
    <>
      <div aria-hidden className="frame-mat" />
      <div className="frame-band frame-band-top">
        <span className="frame-label">
          <span className="size-1.5 rounded-full bg-brass" />
          {site.frame.badge}
        </span>
        <span className="frame-label">
          <span className="hidden md:inline">{site.frame.stack}</span>
          <span className="md:hidden">{site.frame.stackShort}</span>
        </span>
      </div>
      <div className="frame-band frame-band-bottom">
        <span className="frame-label">
          <span className="hidden sm:inline">{site.frame.disclaimer}</span>
          <span className="sm:hidden">{site.frame.disclaimerShort}</span>
        </span>
        <span className="frame-label tabular-nums" aria-live="off">
          Kare&nbsp;<span ref={counterRef} className="text-ink">001</span>&nbsp;/&nbsp;{SEQUENCE.frameCount}
        </span>
      </div>
    </>
  );
}
