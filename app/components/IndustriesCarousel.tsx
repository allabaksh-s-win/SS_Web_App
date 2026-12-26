"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Industry = {
  name: string;
  line: string;
  tags: string[];
  hue: string;
  art: React.ReactNode;
};

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Scene({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true" focusable="false">
      <circle cx="96" cy="22" r="16" fill="rgba(255,255,255,0.10)" />
      <circle cx="18" cy="100" r="22" fill="rgba(255,255,255,0.07)" />
      <path d="M8 104h104" stroke="rgba(255,255,255,0.18)" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 7" />
      {children}
    </svg>
  );
}

const industries: Industry[] = [
  {
    name: "Education & EdTech",
    line: "We build LMS, assessment and school platforms for learning teams.",
    tags: ["LMS", "Assessments", "Parent apps"],
    hue: "from-brand-deep via-brand-blue to-brand-cyan",
    art: (
      <Scene>
        <path {...stroke} d="M22 46 60 30l38 16-38 16z" />
        <path {...stroke} d="M36 56v18c0 7 48 7 48 0V56M98 46v24" />
        <path {...stroke} d="M86 88h20M96 80v16" stroke="#ffb066" />
      </Scene>
    ),
  },
  {
    name: "Healthcare",
    line: "Patient portals, booking and care dashboards we can build for clinics.",
    tags: ["Patient portals", "Booking", "Dashboards"],
    hue: "from-[#123a6d] via-brand-blue to-[#19c2b8]",
    art: (
      <Scene>
        <rect x="28" y="24" width="64" height="72" rx="14" {...stroke} />
        <path {...stroke} d="M60 40v28M46 54h28" stroke="#ffb066" />
        <path {...stroke} d="M38 84h10l5-8 7 14 6-6h16" />
      </Scene>
    ),
  },
  {
    name: "Retail & E-commerce",
    line: "Storefronts, checkout and order systems for growing brands.",
    tags: ["Storefronts", "Checkout", "Orders"],
    hue: "from-[#5b2a68] via-[#9b3d6e] to-brand-orange",
    art: (
      <Scene>
        <path {...stroke} d="M28 40h64l-6 42H36z" />
        <path {...stroke} d="M44 40a16 16 0 0 1 32 0" />
        <circle cx="48" cy="94" r="5" {...stroke} />
        <circle cx="76" cy="94" r="5" {...stroke} />
        <path {...stroke} d="M42 58h36" stroke="#ffb066" />
      </Scene>
    ),
  },
  {
    name: "Real Estate",
    line: "Property portals, lead CRM and viewing workflows for agencies.",
    tags: ["Listings", "Lead CRM", "Viewings"],
    hue: "from-[#173d2c] via-[#1d6a55] to-brand-cyan",
    art: (
      <Scene>
        <path {...stroke} d="M24 58 60 28l36 30" />
        <path {...stroke} d="M34 52v42h52V52M52 94V70h16v24" />
        <circle cx="84" cy="34" r="7" {...stroke} stroke="#ffb066" />
        <path {...stroke} d="M84 41v10M84 46h7" stroke="#ffb066" />
      </Scene>
    ),
  },
  {
    name: "Logistics & Transport",
    line: "Tracking, fleet and delivery platforms with live status updates.",
    tags: ["Live tracking", "Fleet", "Delivery"],
    hue: "from-[#24306e] via-brand-blue to-brand-orange",
    art: (
      <Scene>
        <path {...stroke} d="M18 78V42h52v36M70 56h18l14 14v8H70" />
        <circle cx="36" cy="86" r="8" {...stroke} />
        <circle cx="84" cy="86" r="8" {...stroke} />
        <path {...stroke} d="M18 60h34M24 50h22" stroke="#ffb066" />
      </Scene>
    ),
  },
  {
    name: "Finance & Fintech",
    line: "Secure dashboards, payments and reporting tools for finance teams.",
    tags: ["Dashboards", "Payments", "Reporting"],
    hue: "from-[#102a4c] via-[#14507e] to-[#14b8a6]",
    art: (
      <Scene>
        <rect x="24" y="30" width="72" height="58" rx="12" {...stroke} />
        <path {...stroke} d="M24 48h72" />
        <path {...stroke} d="M36 74l12-12 10 7 16-18" stroke="#ffb066" />
        <path {...stroke} d="M66 51h8v8" stroke="#ffb066" />
      </Scene>
    ),
  },
  {
    name: "Hospitality & Travel",
    line: "Booking, guest experience and operations apps for travel businesses.",
    tags: ["Booking", "Guest apps", "Operations"],
    hue: "from-[#6d2c1e] via-brand-ember to-brand-orange",
    art: (
      <Scene>
        <path {...stroke} d="M28 92V44h44v48M72 62h20v30M20 92h84" />
        <path {...stroke} d="M40 56h8M56 56h8M40 70h8M56 70h8M80 74h6" stroke="#ffd2a1" />
        <circle cx="88" cy="30" r="9" {...stroke} />
        <path {...stroke} d="M88 14v-4M104 30h4M100 18l3-3" />
      </Scene>
    ),
  },
  {
    name: "SaaS & Startups",
    line: "MVP to scale: product platforms, AI features and cloud architecture.",
    tags: ["MVP platforms", "Agentic AI", "Cloud"],
    hue: "from-brand-deep via-[#5b3ea8] to-brand-orange",
    art: (
      <Scene>
        <path {...stroke} d="M60 18c16 10 24 28 22 50l-22 14-22-14c-2-22 6-40 22-50z" />
        <circle cx="60" cy="48" r="10" {...stroke} stroke="#ffb066" />
        <path {...stroke} d="M38 68 24 88l20-4M82 68l14 20-20-4M52 88c2 8 14 8 16 0" />
      </Scene>
    ),
  },
];

export default function IndustriesCarousel() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((next: number) => {
    setDirection(next > index || (index === industries.length - 1 && next === 0) ? 1 : -1);
    setIndex(((next % industries.length) + industries.length) % industries.length);
  }, [index]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % industries.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [paused, reduced, index]);

  const current = industries[index];

  return (
    <div
      className="px-1 pt-1 sm:px-2"
      role="region"
      aria-roledescription="carousel"
      aria-label="Industries we can support"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => { setPaused(true); touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current !== null) {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 42) go(index + (dx < 0 ? 1 : -1));
        }
        touchX.current = null;
        window.setTimeout(() => setPaused(false), 2500);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
        if (e.key === "Home") { e.preventDefault(); go(0); }
        if (e.key === "End") { e.preventDefault(); go(industries.length - 1); }
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand-cyan sm:text-[13px]">
          Industries we can support
        </p>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous industry"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:border-brand-cyan/60 hover:bg-brand-cyan/15">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next industry"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:border-brand-orange/60 hover:bg-brand-orange/15">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>

      <div className="relative mt-4 overflow-hidden" aria-live="off">
        <article
          key={current.name}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${industries.length}: ${current.name}`}
          className={`industry-slide ${direction > 0 ? "industry-slide-next" : "industry-slide-prev"} flex min-h-[24rem] flex-col justify-center gap-5 rounded-[1.7rem] border border-white/10 bg-white/[0.035] p-5 sm:min-h-[27rem] sm:gap-6 sm:p-7`}
        >
          <div className={`relative h-48 w-full shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br ${current.hue} p-3 text-white shadow-[0_24px_48px_-18px_rgba(17,175,203,0.8)] sm:h-56`} aria-hidden="true">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.28),transparent_45%)]" />
            <div className="relative mx-auto h-full aspect-square max-w-full">{current.art}</div>
          </div>
          <div className="min-w-0">
            <h3 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">{current.name}</h3>
            <p className="mt-2.5 text-base leading-relaxed text-mist sm:text-lg">{current.line}</p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${current.name} examples`}>
              {current.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-white/12 bg-ink-2/60 px-3.5 py-1.5 text-xs font-semibold sm:text-[13px] text-slate-200">{tag}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Choose industry">
          {industries.map((item, i) => (
            <button
              key={item.name}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${item.name}`}
              onClick={() => go(i)}
              className={`relative h-2 flex-1 overflow-hidden rounded-full transition ${i === index ? "bg-white/20" : "bg-white/12 hover:bg-white/25"}`}
            >
              {i === index && (
                <span
                  key={`${index}-${paused}-${reduced}`}
                  className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-cyan to-brand-orange ${paused || reduced ? "w-full" : "industry-progress"}`}
                />
              )}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-bold tabular-nums text-slate-400" aria-hidden="true">
          {index + 1}/{industries.length}
        </span>
      </div>
    </div>
  );
}
