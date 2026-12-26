import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@/lib/data";
import { whatsappLink } from "@/lib/site";
import { ServiceTabs } from "../components/Tabs";
import { CtaBand, PageHero } from "../components/Shared";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Agentic AI and automation, SaaS development, web and mobile apps, cloud architecture, CRM and WhatsApp systems, and dedicated development teams.",
};

export default function ServicesPage() {
  const wa = whatsappLink();
  return (
    <>
      <PageHero eyebrow="Services" title={<>Everything you need to launch and <span className="grad-text">grow</span></>}>
        <p>
          Everything you need to launch and grow a digital product, from one accountable team in India
          serving the UAE and clients globally. Explore each service in the tabs below.
        </p>
      </PageHero>

      <section className="shell pb-20 md:pb-24" aria-label="Explore services">
        <ServiceTabs services={services} />
      </section>

      <section className="shell pb-24 md:pb-32" aria-labelledby="all-services">
        <p className="eyebrow">Full list</p>
        <h2 id="all-services" className="h-section mt-5">All services</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Link key={s.slug} href={`/services/${s.slug}`} className="card group block">
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-deep to-brand-cyan text-sm font-black text-white shadow-[0_12px_26px_-10px_rgba(17,175,203,0.9)] transition duration-300 group-hover:from-brand-orange group-hover:to-brand-ember">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-mist transition duration-300 group-hover:border-brand-orange/60 group-hover:bg-brand-orange/15 group-hover:text-brand-orange" aria-hidden="true">
                  →
                </span>
              </div>
              <h3 className="mt-6 text-xl font-extrabold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{s.short}</p>
              <span className="mt-5 inline-block text-sm font-bold text-brand-orange">Learn more →</span>
            </Link>
          ))}
        </div>
      </section>

      <CtaBand
        title="Not sure which service you need?"
        text="Tell us the outcome you want. We will recommend the right approach — and tell you honestly if you do not need us yet."
        whatsapp={wa}
      />
    </>
  );
}
