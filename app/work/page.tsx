import type { Metadata } from "next";
import { products } from "@/lib/data";
import { whatsappLink } from "@/lib/site";
import { ProductTabs } from "../components/Tabs";
import { CtaBand, PageHero } from "../components/Shared";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Products built by School Shaik: Taqaddum Assessments, SkoolSy Platform including ObjectiveSy, AES App and Book Any Boat.",
};

export default function WorkPage() {
  const wa = whatsappLink();
  return (
    <>
      <PageHero eyebrow="Our work" title={<>Platforms and apps we have <span className="grad-text">built</span></>}>
        <p>
          Platforms and apps we have built across education and marketplaces. Product links and
          screenshots will be added here as they are approved for publication.
        </p>
      </PageHero>

      <section className="shell pb-16 md:pb-20" aria-label="Product showcase">
        <ProductTabs products={products} />
      </section>

      <section className="shell grid gap-5 pb-24 sm:grid-cols-2 md:pb-28" aria-label="All products">
        {products.map((p) => (
          <article key={p.name} className="card group !p-0">
            {/* TODO: replace with product screenshot when provided. */}
            <div className="relative flex h-48 items-center justify-center overflow-hidden text-center" aria-hidden="true">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-brand-blue to-brand-cyan transition duration-500 group-hover:scale-105" />
              <div className="grid-bg absolute inset-0 opacity-80" />
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-brand-orange/35 blur-3xl" />
              <div className="relative px-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/75">{p.sector}</p>
                <p className="mt-3 text-3xl font-black tracking-tight text-white">{p.name}</p>
              </div>
            </div>
            <div className="p-7">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand-orange">{p.sector}</p>
              <h2 className="mt-2 text-2xl font-extrabold text-white">{p.name}</h2>
              <p className="grad-text mt-1 font-bold">{p.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-mist">{p.description}</p>
              {p.url ? (
                <a href={p.url} target="_blank" rel="noreferrer" className="mt-5 inline-block text-sm font-bold text-brand-cyan transition hover:text-brand-orange">
                  Visit product →
                </a>
              ) : (
                <span className="chip mt-5">Link coming soon</span>
              )}
            </div>
          </article>
        ))}
      </section>

      <CtaBand
        title="Want a product like these?"
        text="Tell us what you are building and we will suggest the right approach."
        whatsapp={wa}
      />
    </>
  );
}
