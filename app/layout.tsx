import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Header, { Logo } from "./components/Header";
import { site, whatsappLink } from "@/lib/site";
import { services } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "School Shaik — Web, SaaS, Agentic AI & Cloud", template: "%s | School Shaik" },
  description: site.description,
  openGraph: { title: "School Shaik Private Limited", description: site.description, type: "website" },
  icons: { icon: "/school-shaik-logo.svg" },
};

const explore = [
  { href: "/services", label: "Services" },
  { href: "/global", label: "Global" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/start-a-project", label: "Start a Project" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const wa = whatsappLink();
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:font-bold focus:text-brand-deep">
          Skip to content
        </a>
        <Header whatsapp={wa} />

        <main id="main">{children}</main>

        <footer className="relative overflow-hidden border-t border-white/10 bg-ink-2/80">
          <div className="pointer-events-none absolute -top-40 left-1/3 h-80 w-80 rounded-full bg-brand-blue/20 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-32 right-0 h-64 w-64 rounded-full bg-brand-orange/10 blur-3xl" aria-hidden="true" />
          <div className="shell relative grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1.2fr_1fr] md:py-20">
            <div>
              <Link href="/" aria-label="School Shaik home" className="group inline-block">
                <Logo className="h-24" />
              </Link>
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist">
                {site.legalName}. Head office in India, serving clients globally.
                Web, SaaS, agentic AI, automation and cloud architecture — one accountable team.
              </p>
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className="btn-primary mt-7 !px-6 !py-3">
                  Chat on WhatsApp · {site.whatsappDisplay}
                </a>
              ) : (
                <Link href="/start-a-project" className="btn-primary mt-7 !px-6 !py-3">
                  Start a Project →
                </Link>
              )}
            </div>

            <nav aria-label="Footer">
              <h2 className="text-xs font-bold uppercase tracking-[0.26em] text-brand-cyan">Explore</h2>
              <ul className="mt-5 space-y-1">
                {explore.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="group inline-flex items-center gap-2 rounded-lg py-1.5 font-semibold text-slate-300 transition hover:text-white">
                      <span className="h-px w-4 bg-brand-orange/70 transition-all group-hover:w-6" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Services">
              <h2 className="text-xs font-bold uppercase tracking-[0.26em] text-brand-cyan">Services</h2>
              <ul className="mt-5 space-y-1">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="group inline-flex items-center gap-2 rounded-lg py-1.5 text-sm font-semibold text-slate-300 transition hover:text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white/25 transition group-hover:bg-brand-orange group-hover:shadow-[0_0_8px_rgba(236,129,36,1)]" aria-hidden="true" />
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.26em] text-brand-cyan">Legal</h2>
              <ul className="mt-5 space-y-1">
                <li>
                  <Link href="/privacy" className="inline-block rounded-lg py-1.5 font-semibold text-slate-300 transition hover:text-white">Privacy Policy</Link>
                </li>
                <li>
                  <Link href="/terms" className="inline-block rounded-lg py-1.5 font-semibold text-slate-300 transition hover:text-white">Terms</Link>
                </li>
              </ul>
              <div className="glass mt-7 rounded-2xl p-5">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-orange">India → Global</p>
                <p className="mt-2 text-sm leading-relaxed text-mist">
                  Full-stack developers and cloud architects with flexible time-zone overlap for clients worldwide.
                </p>
              </div>
            </div>
          </div>
          <div className="relative border-t border-white/[0.08]">
            <div className="shell flex flex-col items-center justify-between gap-3 py-6 text-sm text-slate-500 sm:flex-row">
              <p>© {new Date().getFullYear()} {site.legalName}. All rights reserved.</p>
              <Link href="/admin" className="text-xs font-semibold text-slate-600 transition hover:text-slate-300">
                Admin Login
              </Link>
              <p className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_rgba(17,175,203,1)]" aria-hidden="true" />
                Web · SaaS · Agentic AI · Cloud
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
