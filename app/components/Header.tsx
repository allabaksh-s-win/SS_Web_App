"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const nav = [
  { href: "/services", label: "Services" },
  { href: "/global", label: "Global" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
];

export function Logo({ className = "h-14" }: { className?: string }) {
  return (
    <span className="logo-stage inline-flex items-center justify-center rounded-[1.15rem] px-3 py-1.5 transition duration-300 group-hover:-translate-y-px group-hover:border-brand-orange/45 group-hover:shadow-[0_16px_40px_-12px_rgba(236,129,36,0.7)]">
      {/* Original School Shaik logo, used exactly as supplied. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/school-shaik-logo.svg" alt="School Shaik" width={854} height={507} className={`logo-img aspect-[854/507] ${className} w-auto max-w-full`}  />
    </span>
  );
}

export default function Header({ whatsapp }: { whatsapp: string | null }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`mx-auto mt-3 flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-3 py-2.5 transition-all duration-300 sm:mx-5 sm:px-4 lg:mx-auto ${
          scrolled || open
            ? "border border-white/12 bg-ink-2/85 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            : "border border-white/[0.07] bg-ink/55 backdrop-blur-md"
        }`}
      >
        <Link href="/" aria-label="School Shaik home" className="group shrink-0" onClick={() => setOpen(false)}>
          <Logo className="h-14 sm:h-16" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm font-bold transition duration-300 xl:px-5 ${
                isActive(item.href)
                  ? "bg-gradient-to-r from-brand-deep via-brand-blue to-brand-cyan text-white shadow-[0_10px_24px_-10px_rgba(17,175,203,0.8)]"
                  : "text-mist hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              {item.label}
              {isActive(item.href) ? (
                <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand-orange shadow-[0_0_8px_rgba(236,129,36,1)]" />
              ) : null}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 xl:gap-2.5">
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="hidden whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-bold text-white transition hover:border-brand-cyan/60 hover:bg-brand-cyan/10 md:block xl:px-5"
            >
              WhatsApp
            </a>
          ) : null}
          <Link
            href="/start-a-project"
            className="btn-primary hidden whitespace-nowrap !px-5 !py-2.5 sm:inline-flex xl:!px-6"
            aria-current={isActive("/start-a-project") ? "page" : undefined}
          >
            Start a Project
            <span aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:border-brand-cyan/60 lg:hidden"
          >
            <span className="relative block h-3.5 w-5" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-0.5 w-full rounded bg-current transition duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 rounded bg-current transition duration-300 ${open ? "opacity-0" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-0.5 w-full rounded bg-current transition duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="mx-3 mt-2 rounded-2xl border border-white/12 bg-ink-2/95 p-3 shadow-2xl backdrop-blur-xl sm:mx-5 lg:hidden"
        >
          <ul className="grid gap-1.5">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex items-center justify-between rounded-xl px-4 py-3.5 font-bold transition ${
                    isActive(item.href)
                      ? "bg-gradient-to-r from-brand-deep via-brand-blue to-brand-cyan text-white"
                      : "text-mist hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {item.label}
                  <span aria-hidden="true" className={isActive(item.href) ? "text-brand-orange" : "text-slate-600"}>→</span>
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link href="/start-a-project" onClick={() => setOpen(false)} className="btn-primary w-full">
                Start a Project →
              </Link>
            </li>
            {whatsapp ? (
              <li>
                <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-ghost w-full">
                  Chat on WhatsApp
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
