import type { Metadata } from "next";
import Link from "next/link";
import { services, products, engagementModels, processSteps } from "@/lib/data";
import { whatsappLink } from "@/lib/site";
import { ProductTabs, ServiceTabs } from "./components/Tabs";
import IndustriesCarousel from "./components/IndustriesCarousel";
import { CtaBand } from "./components/Shared";

export const metadata: Metadata = {
  title: "Web, SaaS, Agentic AI & Cloud Development for Global Clients",
  description:
    "School Shaik Private Limited builds web apps, SaaS products, mobile apps, agentic AI, automation and cloud architecture. India head office, serving clients globally.",
};

export default function HomePage() {
  const wa = whatsappLink();
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pb-20 pt-36 md:pb-28 md:pt-48">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-40 right-[-6rem] h-[28rem] w-[28rem] rounded-full bg-brand-cyan/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute left-[-8rem] top-64 h-80 w-80 rounded-full bg-brand-deep/50 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-56 w-56 rounded-full bg-brand-orange/15 blur-3xl" aria-hidden="true" />

        <div className="shell relative grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="chip">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange shadow-[0_0_10px_rgba(236,129,36,1)]" aria-hidden="true" />
              School Shaik Private Limited · India HQ · Global clients
            </span>
            <h1 className="h-display mt-7">
              We build web, SaaS and <span className="grad-text">agentic AI</span> products that win customers.
            </h1>
            <p className="lede mt-6 max-w-2xl">
              Full-stack developers and cloud architects, head office in India, serving clients
              worldwide — from first MVP to platforms that scale.
            </p>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link href="/start-a-project" className="btn-primary">
                Start a Project <span aria-hidden="true">→</span>
              </Link>
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost">Chat on WhatsApp</a>
              ) : (
                <Link href="/work" className="btn-ghost">See our work</Link>
              )}
            </div>
            <ul className="mt-10 flex flex-wrap gap-2.5" aria-label="Capabilities">
              {["Agentic AI", "SaaS Products", "Web & Mobile Apps", "Cloud Architecture", "CRM & WhatsApp"].map((c) => (
                <li key={c} className="chip transition hover:border-brand-cyan/50 hover:text-white">{c}</li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-brand-cyan/25 via-transparent to-brand-orange/25 blur-2xl" aria-hidden="true" />
            <div className="glass relative overflow-hidden rounded-[2rem] p-4">
              <div className="logo-stage rounded-[1.6rem] px-8 py-6 sm:px-10 sm:py-7">
                {/* Original School Shaik logo, used exactly as supplied. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/school-shaik-logo.svg" alt="School Shaik" width={854} height={507} className="logo-img mx-auto w-full max-w-[17rem]" />
              </div>

              <IndustriesCarousel />

              <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 px-2 pb-2 pt-4 text-center">
                <div>
                  <p className="text-xl font-black text-white">{services.length}</p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Services</p>
                </div>
                <div>
                  <p className="text-xl font-black text-white">{products.length}</p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Products built</p>
                </div>
                <div>
                  <p className="grad-text text-xl font-black">Global</p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Client reach</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services tabs */}
      <section className="section relative" aria-labelledby="services-heading">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow">What we do</p>
              <h2 id="services-heading" className="h-section mt-5">
                One team for your <span className="grad-text">whole product</span>
              </h2>
              <p className="lede mt-4">
                Design, development, AI, cloud and the systems that turn enquiries into clients.
                Pick a service to see exactly what is included.
              </p>
            </div>
            <Link href="/services" className="btn-ghost">All services →</Link>
          </div>
          <div className="mt-10">
            <ServiceTabs services={services} />
          </div>
        </div>
      </section>

      {/* Product showcase tabs */}
      <section className="section relative" aria-labelledby="work-heading">
        <div className="pointer-events-none absolute left-0 top-24 h-72 w-72 rounded-full bg-brand-blue/20 blur-3xl" aria-hidden="true" />
        <div className="shell relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="eyebrow">Proof, not promises</p>
              <h2 id="work-heading" className="h-section mt-5">
                Products we have <span className="grad-text">built</span>
              </h2>
              <p className="lede mt-4">
                Real platforms across education and marketplaces — including Arabic-language assessment.
              </p>
            </div>
            <Link href="/work" className="btn-ghost">View all work →</Link>
          </div>
          <div className="mt-10">
            <ProductTabs products={products} />
          </div>
        </div>
      </section>

      {/* Process timeline */}
      <section className="section" aria-labelledby="process-heading">
        <div className="shell">
          <p className="eyebrow">How we work</p>
          <h2 id="process-heading" className="h-section mt-5 max-w-2xl">
            Clear steps. <span className="grad-text">No surprises.</span>
          </h2>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            <span className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-brand-cyan/60 via-brand-blue/50 to-brand-orange/70 md:block" aria-hidden="true" />
            {processSteps.map((step, i) => (
              <li key={step.title} className="group relative">
                <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-ink-2 text-lg font-black text-white shadow-[0_16px_36px_-14px_rgba(17,175,203,0.8)] transition duration-300 group-hover:-translate-y-1 group-hover:border-brand-orange/60">
                  <span className="grad-text">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <div className="card mt-6 !p-6">
                  <h3 className="text-lg font-extrabold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Engagement models */}
      <section className="section !pt-4" aria-labelledby="engage-heading">
        <div className="shell">
          <p className="eyebrow">Ways to work with us</p>
          <h2 id="engage-heading" className="h-section mt-5 max-w-2xl">
            Pick the model that <span className="grad-text">fits your stage</span>
          </h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {engagementModels.map((m, i) => (
              <article key={m.title} className="card group">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-deep to-brand-cyan text-sm font-black text-white shadow-[0_12px_26px_-10px_rgba(17,175,203,0.9)] transition duration-300 group-hover:from-brand-orange group-hover:to-brand-ember">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-white">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{m.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Have a product, platform or automation in mind?"
        text="Tell us about it. We will reply with honest next steps, a clear plan and costs checked before anything billable is created."
        whatsapp={wa}
      />
    </>
  );
}
