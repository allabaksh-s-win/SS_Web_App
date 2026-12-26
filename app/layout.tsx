import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "School Shaik — Web, SaaS, Agentic AI & Cloud", template: "%s | School Shaik" },
  description: site.description,
  openGraph: { title: "School Shaik Private Limited", description: site.description, type: "website" },
  icons: { icon: "/logo-icon.webp" },
};

const nav = [
  { href: "/services", label: "Services" },
  { href: "/uae", label: "UAE" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const wa = whatsappLink();
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" aria-label="School Shaik home" className="shrink-0">
              {/* Placeholder logo: horizontal-light. Replace with final chosen logo. */}
              <Image src="/logo-horizontal-light.webp" alt="School Shaik" width={150} height={44} priority className="h-11 w-auto" />
            </Link>
            <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="font-medium text-slate-700 hover:text-brand-deep">
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className="hidden rounded-lg border border-brand-deep px-4 py-2 font-medium text-brand-deep hover:bg-slate-50 sm:block">
                  WhatsApp
                </a>
              ) : null}
              <Link href="/start-a-project" className="cta-gradient rounded-lg px-4 py-2 font-semibold text-white shadow-sm hover:opacity-95">
                Start a Project
              </Link>
            </div>
          </div>
          <nav aria-label="Mobile" className="flex gap-5 overflow-x-auto px-4 pb-3 md:hidden">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="whitespace-nowrap font-medium text-slate-700">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main id="main">{children}</main>

        <footer className="brand-gradient mt-20 text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-3">
            <div>
              <Image src="/logo-horizontal-dark.webp" alt="School Shaik" width={150} height={44} className="h-11 w-auto rounded bg-white/10 p-1" />
              <p className="mt-4 text-sm text-white/85">
                {site.legalName}. Head office in India, serving clients globally with a focus on the UAE.
              </p>
            </div>
            <nav aria-label="Footer">
              <h2 className="font-semibold">Explore</h2>
              <ul className="mt-3 space-y-2 text-white/85">
                {nav.map((item) => (
                  <li key={item.href}><Link className="hover:text-white" href={item.href}>{item.label}</Link></li>
                ))}
                <li><Link className="hover:text-white" href="/start-a-project">Start a Project</Link></li>
              </ul>
            </nav>
            <div>
              <h2 className="font-semibold">Legal</h2>
              <ul className="mt-3 space-y-2 text-white/85">
                <li><Link className="hover:text-white" href="/privacy">Privacy Policy</Link></li>
                <li><Link className="hover:text-white" href="/terms">Terms</Link></li>
              </ul>
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className="mt-5 inline-block rounded-lg bg-white px-4 py-2 font-semibold text-brand-deep">
                  Chat on WhatsApp
                </a>
              ) : null}
            </div>
          </div>
          <div className="border-t border-white/20 py-4 text-center text-sm text-white/75">
            © {new Date().getFullYear()} {site.legalName}. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}
