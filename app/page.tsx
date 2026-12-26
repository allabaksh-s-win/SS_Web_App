import type { Metadata } from "next";
import Link from "next/link";
import { services, products, engagementModels, processSteps } from "@/lib/data";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Web, SaaS, Agentic AI & Cloud Development for UAE and Global Clients",
  description:
    "School Shaik Private Limited builds web apps, SaaS products, mobile apps, agentic AI, automation and cloud architecture. India head office, serving the UAE and clients globally.",
};

export default function HomePage() {
  const wa = whatsappLink();
  return (
    <>
      <section className="brand-gradient text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <p className="font-semibold uppercase tracking-wide text-white/80">School Shaik Private Limited</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            We build web, SaaS and agentic AI products that win customers.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/90">
            Full-stack developers and cloud architects, head office in India, serving businesses in the
            UAE and globally — from first MVP to platforms that scale.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/start-a-project" className="cta-gradient rounded-lg px-6 py-3 font-semibold text-white shadow hover:opacity-95">
              Start a Project
            </Link>
            {wa ? (
              <a href={wa} target="_blank" rel="noreferrer" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-deep hover:bg-slate-100">
                Chat on WhatsApp
              </a>
            ) : (
              <Link href="/work" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-deep hover:bg-slate-100">
                See our work
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="services-heading">
        <h2 id="services-heading" className="text-3xl font-bold text-brand-deep">Services</h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          One team for your whole product: design, development, AI, cloud and the systems that turn
          enquiries into clients.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`} className="group rounded-2xl border border-slate-200 p-6 shadow-sm transition hover:border-brand-cyan hover:shadow">
              <h3 className="text-xl font-semibold text-brand-deep group-hover:text-brand-blue">{s.title}</h3>
              <p className="mt-2 text-slate-600">{s.short}</p>
              <span className="mt-4 inline-block font-medium text-brand-ember">Learn more →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16" aria-labelledby="work-heading">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="work-heading" className="text-3xl font-bold text-brand-deep">Products we have built</h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Real platforms across education and marketplaces — including Arabic-language assessment.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {products.map((p) => (
              <article key={p.name} className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-wide text-brand-orange">{p.sector}</p>
                <h3 className="mt-2 text-xl font-semibold text-brand-deep">{p.name}</h3>
                <p className="font-medium text-slate-700">{p.tagline}</p>
                <p className="mt-2 text-slate-600">{p.description}</p>
              </article>
            ))}
          </div>
          <Link href="/work" className="mt-8 inline-block font-semibold text-brand-deep underline">
            View all work
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="process-heading">
        <h2 id="process-heading" className="text-3xl font-bold text-brand-deep">How we work</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-4">
          {processSteps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-slate-200 p-6">
              <span className="brand-gradient inline-flex h-9 w-9 items-center justify-center rounded-full font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 font-semibold text-brand-deep">{step.title}</h3>
              <p className="mt-1 text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-slate-50 py-16" aria-labelledby="engage-heading">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="engage-heading" className="text-3xl font-bold text-brand-deep">Ways to work with us</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {engagementModels.map((m) => (
              <article key={m.title} className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-brand-deep">{m.title}</h3>
                <p className="mt-2 text-slate-600">{m.text}</p>
              </article>
            ))}
          </div>
          <div className="brand-gradient mt-12 rounded-3xl p-8 text-white md:p-12">
            <h2 className="text-2xl font-bold md:text-3xl">Have a product, platform or automation in mind?</h2>
            <p className="mt-3 max-w-2xl text-white/90">
              Tell us about it. We will reply with honest next steps, a clear plan and costs checked
              before anything billable is created.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/start-a-project" className="cta-gradient rounded-lg px-6 py-3 font-semibold text-white">Start a Project</Link>
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-deep">Chat on WhatsApp</a>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
