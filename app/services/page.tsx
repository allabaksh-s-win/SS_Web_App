import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@/lib/data";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Agentic AI and automation, SaaS development, web and mobile apps, cloud architecture, CRM and WhatsApp systems, and dedicated development teams.",
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-4xl font-bold text-brand-deep">Services</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Everything you need to launch and grow a digital product, from one accountable team in India
        serving the UAE and clients globally.
      </p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className="group rounded-2xl border border-slate-200 p-6 shadow-sm transition hover:border-brand-cyan hover:shadow">
            <h2 className="text-xl font-semibold text-brand-deep">{s.title}</h2>
            <p className="mt-2 text-slate-600">{s.short}</p>
            <span className="mt-4 inline-block font-medium text-brand-ember">Learn more →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
