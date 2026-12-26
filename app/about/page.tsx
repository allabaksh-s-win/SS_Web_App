import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/data";
import { whatsappLink } from "@/lib/site";
import { CheckList, CtaBand, PageHero } from "../components/Shared";

export const metadata: Metadata = {
  title: "About",
  description:
    "School Shaik Private Limited is an India-headquartered software consultancy with full-stack developers and cloud architects, serving clients globally.",
};

const principles = [
  "Clear scope, timeline and cost before work begins",
  "Costs checked before billable cloud resources are created",
  "Weekly demos and transparent progress reporting",
  "Human approval and audit trails in every AI system we ship",
  "Support after launch, not just delivery",
];

export default function AboutPage() {
  const wa = whatsappLink();
  return (
    <>
      <PageHero eyebrow="About" title={<>About <span className="grad-text">School Shaik</span></>}>
        <p>
          School Shaik Private Limited is a software consultancy headquartered in India. We help
          businesses worldwide build web applications, SaaS products, mobile apps,
          agentic AI and automation systems, and the cloud architecture underneath them.
        </p>
      </PageHero>

      <section className="shell grid items-stretch gap-5 pb-20 lg:grid-cols-2 md:pb-24">
        <div className="glass relative overflow-hidden rounded-[2rem] p-4">
          <div className="logo-stage flex h-full items-center rounded-[1.6rem] px-6 py-14 sm:px-10">
            {/* Original School Shaik logo, used exactly as supplied. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/school-shaik-logo.svg" alt="School Shaik" width={854} height={507} className="logo-img mx-auto aspect-[854/507] h-auto w-full max-w-lg" />
          </div>
        </div>
        <div className="card !p-8 sm:!p-10">
          <p className="eyebrow">One accountable team</p>
          <h2 className="mt-5 text-2xl font-extrabold text-white sm:text-3xl">
            Developers, cloud architects and product thinking — together
          </h2>
          <p className="mt-4 leading-relaxed text-mist">
            Our team includes full-stack developers and cloud architects, so design, development,
            deployment and support stay with one accountable team. We have built education platforms
            including Taqaddum Assessments (Arabic assessment), the SkoolSy Platform with ObjectiveSy,
            and the AES App, as well as Book Any Boat.
          </p>
          <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Products">
            {products.map((p) => (
              <li key={p.name}>
                <Link href="/work" className="chip transition hover:border-brand-orange/60 hover:text-white">{p.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell pb-24 md:pb-28" aria-labelledby="how-heading">
        <div className="glass relative overflow-hidden rounded-[2rem] p-8 sm:p-12">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="eyebrow">Principles</p>
              <h2 id="how-heading" className="h-section mt-5">How we work</h2>
              <p className="lede mt-4">The standards behind every project we ship.</p>
            </div>
            <CheckList items={principles} orange />
          </div>
        </div>
      </section>

      <CtaBand
        title="Work with the team behind these products"
        text="Tell us about your project and we will reply with honest next steps and a clear plan."
        whatsapp={wa}
      />
    </>
  );
}
