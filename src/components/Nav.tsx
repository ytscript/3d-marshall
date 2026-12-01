"use client";

import { site } from "@/config/site";
import { scrollToHash } from "@/lib/lenis-store";

export default function Nav() {
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = e.currentTarget.getAttribute("href");
    if (!href?.startsWith("#")) return;
    e.preventDefault();
    scrollToHash(href);
  };

  return (
    <header className="nav-bar fixed z-50" style={{ top: "var(--frame-t)", left: "var(--frame-s)", right: "var(--frame-s)" }}>
      <nav className="mx-auto flex h-13 max-w-[1400px] items-center justify-between px-5 md:px-8">
        <a href="#overview" onClick={go} className="text-[13px] font-semibold tracking-[0.32em]">
          {site.brand}
        </a>
        <div className="hidden items-center gap-9 md:flex">
          {site.nav.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={go}
              className="text-[13px] text-ink-soft transition-colors duration-300 hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </div>
        <a
          href={site.navCta.href}
          onClick={go}
          className="rounded-full bg-ink px-4 py-1.5 text-[12px] font-medium text-bg transition-opacity duration-300 hover:opacity-80"
        >
          {site.navCta.label}
        </a>
      </nav>
    </header>
  );
}
