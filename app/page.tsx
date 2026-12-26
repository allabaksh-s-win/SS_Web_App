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

const clientReviews = [
  {
    quote:
      "Our assessment platform was delivered in full, and the support did not stop at launch. Whenever we raise a request, the team responds, guides us and keeps the platform running smoothly.",
    team: "Taqaddum Assessments team",
    context: "Arabic assessment platform",
    badge: "Delivered · Ongoing support",
    featured: true,
  },
  {
    quote:
      "A dependable delivery experience from start to finish. The team understood what we needed, built it properly and handed over a product we could confidently take forward.",
    team: "Book Any Boat team",
    context: "Booking platform",
    badge: "Project delivered",
  },
  {
    quote:
      "The core of our platform was built and delivered with care. Communication stayed clear throughout, and support was there whenever we needed guidance.",
    team: "EngineersHive team",
    context: "Platform core delivery",
    badge: "Core delivered",
  },
  {
    quote:
      "Our content development work was completed to a high standard. The team was responsive, organised and supportive at every step of the delivery.",
    team: "GBS team",
    context: "Content development",
    badge: "Project delivered",
  },
  {
    quote:
      "Working with the team has been a positive, collaborative experience. Progress is shared clearly, questions are answered promptly and support feels genuinely invested in our success.",
    team: "AES App team",
    context: "Mobile app · ongoing collaboration",
    badge: "In progress · Supported throughout",
  },
];

function Stars() {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label="Rated 5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-4 w-4 fill-brand-orange drop-shadow-[0_0_6px_rgba(236,129,36,0.65)]" aria-hidden="true">
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </span>
  );
}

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
            <div className="glass relative overflow-hidden rounded-[2rem] p-4 sm:p-5">
              <IndustriesCarousel />

              <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 px-2 pb-1 pt-3.5 text-center">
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

      {/* Client reviews */}
      <section className="section relative !pt-4" aria-labelledby="reviews-heading">
        <div className="pointer-events-none absolute right-0 top-16 h-80 w-80 rounded-full bg-brand-orange/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-brand-cyan/10 blur-3xl" aria-hidden="true" />
        <div className="shell relative">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow justify-center">Client reviews</p>
            <h2 id="reviews-heading" className="h-section mt-5">
              Clients trust our <span className="grad-text">delivery and support</span>
            </h2>
            <p className="lede mt-4">
              Positive feedback from the teams we have delivered for — and the ongoing support
              that continues after launch.
            </p>
          </div>

          <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-label="Client reviews">
            {clientReviews.map((review) => (
              <li key={review.team} className={review.featured ? "md:col-span-2 lg:col-span-1 lg:row-span-1" : undefined}>
                <figure className="card flex h-full flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <Stars />
                    <span className="text-4xl font-black leading-none text-brand-cyan/30" aria-hidden="true">&ldquo;</span>
                  </div>
                  <blockquote className="mt-5 flex-1">
                    <p className="text-[15px] leading-relaxed text-slate-200">{review.quote}</p>
                  </blockquote>
                  <figcaption className="mt-6 border-t border-white/10 pt-5">
                    <p className="font-extrabold text-white">{review.team}</p>
                    <p className="mt-1 text-sm text-mist">{review.context}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/30 bg-brand-cyan/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-cyan">
                      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-none stroke-current stroke-2" aria-hidden="true">
                        <path d="M4 10.5l4 4L16 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {review.badge}
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}

            <li>
              <div className="glass flex h-full flex-col items-start justify-center rounded-3xl p-7">
                <Stars />
                <p className="mt-5 text-xl font-extrabold leading-snug text-white">
                  Delivery is only the start — <span className="grad-text">support is part of the partnership.</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-mist">
                  From launch to ongoing requests, we stay with our clients after go-live.
                </p>
                <Link href="/work" className="btn-ghost mt-6">See our work →</Link>
              </div>
            </li>
          </ul>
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
