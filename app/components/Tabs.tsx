"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Product, Service } from "@/lib/data";

function useTabs<T>(items: T[]) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (active + 1) % items.length;
    if (e.key === "ArrowLeft") next = (active - 1 + items.length) % items.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    if (next !== null) {
      e.preventDefault();
      setActive(next);
      refs.current[next]?.focus();
    }
  };
  return { active, setActive, refs, onKeyDown };
}

const shortLabel: Record<string, string> = {
  "agentic-ai-automation": "Agentic AI",
  "saas-development": "SaaS",
  "web-apps": "Web Apps",
  "mobile-apps": "Mobile",
  "cloud-architecture": "Cloud / AWS",
  "crm-whatsapp": "CRM & WhatsApp",
  "dedicated-team": "Dedicated Team",
};

export function ServiceTabs({ services }: { services: Service[] }) {
  const { active, setActive, refs, onKeyDown } = useTabs(services);
  const s = services[active];

  return (
    <div>
      <div role="tablist" aria-label="Services" className="tab-rail" onKeyDown={onKeyDown}>
        {services.map((item, i) => (
          <button
            key={item.slug}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`service-tab-${item.slug}`}
            aria-selected={i === active}
            aria-controls={`service-panel-${item.slug}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="tab-btn"
          >
            <span className="tab-dot" aria-hidden="true" />
            {shortLabel[item.slug] ?? item.title}
          </button>
        ))}
      </div>

      <div
        key={s.slug}
        role="tabpanel"
        id={`service-panel-${s.slug}`}
        aria-labelledby={`service-tab-${s.slug}`}
        className="tab-panel glass mt-5 overflow-hidden rounded-[2rem]"
      >
        <div className="grid lg:grid-cols-[1.15fr_1fr]">
          <div className="relative p-8 sm:p-12">
            <div className="grid-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
            <div className="relative">
              <span className="chip">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-orange shadow-[0_0_10px_rgba(236,129,36,1)]" />
                Service {String(active + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{s.title}</h3>
              <p className="mt-4 max-w-xl leading-relaxed text-mist">{s.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/services/${s.slug}`} className="btn-primary">
                  Explore this service <span aria-hidden="true">→</span>
                </Link>
                <Link href={`/start-a-project?service=${s.slug}`} className="btn-ghost">
                  Start with this
                </Link>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 bg-ink-2/60 p-8 sm:p-12 lg:border-l lg:border-t-0">
            <h4 className="text-xs font-bold uppercase tracking-[0.24em] text-brand-cyan">What is included</h4>
            <ul className="mt-5 space-y-3.5">
              {s.includes.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-slate-200">
                  <span className="tick" aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <h4 className="mt-8 text-xs font-bold uppercase tracking-[0.24em] text-brand-orange">What you get</h4>
            <ul className="mt-5 space-y-3.5">
              {s.outcomes.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-slate-200">
                  <span className="tick tick-orange" aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductTabs({ products }: { products: Product[] }) {
  const { active, setActive, refs, onKeyDown } = useTabs(products);
  const p = products[active];

  return (
    <div>
      <div role="tablist" aria-label="Products we have built" className="tab-rail" onKeyDown={onKeyDown}>
        {products.map((item, i) => (
          <button
            key={item.name}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`product-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`product-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="tab-btn"
          >
            <span className="tab-dot" aria-hidden="true" />
            {item.name}
          </button>
        ))}
      </div>

      <div
        key={p.name}
        role="tabpanel"
        id={`product-panel-${active}`}
        aria-labelledby={`product-tab-${active}`}
        className="tab-panel mt-5 overflow-hidden rounded-[2rem] border border-white/12"
      >
        <div className="grid lg:grid-cols-2">
          {/* TODO: replace with product screenshot when provided. */}
          <div className="relative flex min-h-72 items-center justify-center overflow-hidden p-10 text-center lg:min-h-[26rem]" aria-hidden="true">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-brand-blue to-brand-cyan" />
            <div className="grid-bg absolute inset-0 opacity-80" />
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-orange/35 blur-3xl" />
            <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-brand-cyan/40 blur-3xl" />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/75">{p.sector}</p>
              <p className="mt-4 text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-5xl">{p.name}</p>
              <span className="mx-auto mt-6 block h-1 w-20 rounded-full bg-gradient-to-r from-brand-orange to-brand-ember" />
            </div>
          </div>
          <div className="glass flex flex-col justify-center rounded-none border-0 p-8 sm:p-12">
            <span className="chip self-start">{p.sector}</span>
            <h3 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{p.name}</h3>
            <p className="grad-text mt-2 text-lg font-bold">{p.tagline}</p>
            <p className="mt-4 leading-relaxed text-mist">{p.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {p.url ? (
                <a href={p.url} target="_blank" rel="noreferrer" className="btn-blue">
                  Visit product <span aria-hidden="true">→</span>
                </a>
              ) : null}
              <Link href="/work" className="btn-ghost">View all work</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
