import { site } from "@/config/site";
import { cn } from "@/lib/utils";

function SectionHeader({ label, title }: { label: string; title: string }) {
  return (
    <header data-reveal className="max-w-3xl">
      <p className="label-mono text-ink-soft">{label}</p>
      <h2 className="mt-5 text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance">
        {title}
      </h2>
    </header>
  );
}

export function Features() {
  const { label, title, items } = site.features;
  return (
    <section id="features" className="px-6 py-32 md:px-10 md:py-44">
      <div className="mx-auto max-w-[1240px]">
        <SectionHeader label={label} title={title} />
        <div className="mt-16 grid gap-3 sm:grid-cols-2 md:mt-24 lg:grid-cols-4">
          {items.map((f, i) => (
            <article
              key={f.title}
              data-reveal
              style={{ "--d": `${(i % 4) * 70}ms` } as React.CSSProperties}
              className={cn(
                "flex min-h-[19rem] flex-col justify-between rounded-[28px] border border-white/40 bg-white/25 p-8 md:p-10",
                "wide" in f && f.wide && "lg:col-span-2",
              )}
            >
              <p className="text-[clamp(3rem,5.5vw,5rem)] leading-none font-light tracking-[-0.05em] tabular-nums">
                {f.stat}
              </p>
              <div className="mt-10">
                <h3 className="text-lg font-medium tracking-[-0.02em]">{f.title}</h3>
                <p className="mt-2 max-w-sm text-[0.95rem] leading-relaxed text-ink-soft">{f.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Specs() {
  const { label, title, groups } = site.specs;
  return (
    <section id="specs" className="px-6 py-32 md:px-10 md:py-44">
      <div className="mx-auto max-w-[1240px]">
        <SectionHeader label={label} title={title} />
        <p data-reveal className="mt-4 text-sm text-ink-soft">
          {site.specs.note}
        </p>
        <div className="mt-16 border-t border-line md:mt-24">
          {groups.map((g) => (
            <div key={g.title} data-reveal className="grid gap-4 border-b border-line py-10 md:grid-cols-12 md:gap-10">
              <h3 className="text-xl font-medium tracking-[-0.02em] md:col-span-4">{g.title}</h3>
              <table className="w-full md:col-span-8">
                <tbody>
                  {g.rows.map(([k, v]) => (
                    <tr key={k} className="border-b border-line/70 last:border-0">
                      <th scope="row" className="w-2/5 py-4 pr-6 text-left align-top text-[0.95rem] font-normal text-ink-soft">
                        {k}
                      </th>
                      <td className="py-4 text-[0.95rem] tracking-[-0.01em]">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWasBuilt() {
  const h = site.how;
  return (
    <section id="how" className="px-6 pb-32 md:px-10 md:pb-44">
      <div className="mx-auto max-w-[1240px]">
        <p data-reveal className="label-mono text-ink-soft">
          {h.label}
        </p>
        <div className="mt-10 grid gap-12 md:mt-16 lg:grid-cols-12 lg:gap-20">
          <div data-reveal className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
            <h2 className="text-[clamp(2.25rem,4.6vw,4.25rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance">
              {h.title}
            </h2>
            <p className="mt-6 max-w-xl text-[clamp(1.1rem,1.5vw,1.35rem)] leading-relaxed tracking-[-0.015em]">{h.lead}</p>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-7">
              {h.figures.map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-[clamp(2rem,3vw,2.75rem)] leading-none font-light tracking-[-0.04em] whitespace-nowrap">
                    {value}
                  </dd>
                  <dd className="mt-2 text-sm text-ink-soft">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-7">
            <ol className="border-t border-line">
              {h.steps.map(([title, body], i) => (
                <li
                  key={title}
                  data-reveal
                  style={{ "--d": `${i * 60}ms` } as React.CSSProperties}
                  className="border-b border-line py-7"
                >
                  <h3 className="text-[1.2rem] font-medium tracking-[-0.02em]">{title}</h3>
                  <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">{body}</p>
                </li>
              ))}
            </ol>
            <p data-reveal className="mt-8 text-sm leading-relaxed text-ink-soft">
              {h.stack}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const f = site.footer;
  return (
    <footer className="overflow-hidden px-6 pt-8 md:px-10">
      <div className="mx-auto grid max-w-[1240px] gap-6 border-t border-line pt-12">
        <p className="label-mono text-ink-soft">{f.label}</p>
        <p className="max-w-3xl text-sm leading-relaxed">{f.note}</p>
        <a href="#overview" className="text-sm text-ink-soft transition-colors hover:text-ink">
          Başa dön ↑
        </a>
      </div>
      <p
        aria-hidden
        className="mx-auto mt-10 max-w-[1240px] text-center text-[22vw] leading-[0.74] font-semibold tracking-[-0.08em] text-ink/[0.06] select-none xl:text-[17rem]"
      >
        {site.brand}
      </p>
    </footer>
  );
}
