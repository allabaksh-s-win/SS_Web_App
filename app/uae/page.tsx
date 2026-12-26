import type { Metadata } from "next";
import Link from "next/link";
import { whatsappLink } from "@/lib/site";
import { CheckList, CtaBand, PageHero } from "../components/Shared";

export const metadata: Metadata = {
  title: "Software Development for UAE Businesses",
  description:
    "School Shaik Private Limited helps UAE businesses with web apps, SaaS, agentic AI, automation and cloud architecture. Head office in India, serving the UAE with time-zone overlap and Arabic product experience.",
};

const audiences = [
  {
    title: "For schools & education",
    text: "Assessment platforms, school systems and parent communication — proven by Taqaddum Assessments, SkoolSy and ObjectiveSy.",
  },
  {
    title: "For growing businesses",
    text: "Websites that win enquiries, CRM and WhatsApp systems so no lead is lost, and automation that removes repetitive work.",
  },
  {
    title: "For product founders",
    text: "SaaS and mobile products from MVP to scale, with cloud architecture designed for cost and reliability from day one.",
  },
];

const reasons = [
  "Time-zone overlap for same-day communication and demos",
  "Arabic product experience, including Arabic assessment workflows",
  "WhatsApp-first customer communication, done the compliant way",
  "Costs checked before billable cloud resources are created",
  "One accountable team: developers, cloud architects and product thinking",
];

export default function UaePage() {
  const wa = whatsappLink("Hello School Shaik, I am based in the UAE and would like to discuss a project.");
  return (
    <>
      <PageHero
        eyebrow="UAE focus"
        title={<>Software development for <span className="grad-text">UAE businesses</span></>}
      >
        <p>
          School Shaik Private Limited is headquartered in India and works with clients in the UAE and
          globally. We are transparent about that: you get a full-stack development team and cloud
          architects with strong time-zone overlap with the UAE, clear communication, and experience
          building Arabic-language products such as Taqaddum Assessments.
        </p>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link href="/start-a-project" className="btn-primary">Start a Project →</Link>
          {wa ? (
            <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost">Chat on WhatsApp</a>
          ) : (
            <Link href="/work" className="btn-ghost">See our work</Link>
          )}
        </div>
      </PageHero>

      <section className="shell grid gap-5 pb-20 md:grid-cols-3 md:pb-24" aria-label="Who we help in the UAE">
        {audiences.map((a, i) => (
          <article key={a.title} className="card group">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-deep to-brand-cyan text-sm font-black text-white shadow-[0_12px_26px_-10px_rgba(17,175,203,0.9)] transition duration-300 group-hover:from-brand-orange group-hover:to-brand-ember">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h2 className="mt-6 text-xl font-extrabold text-white">{a.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-mist">{a.text}</p>
          </article>
        ))}
      </section>

      <section className="shell pb-24 md:pb-28" aria-labelledby="uae-why">
        <div className="glass relative overflow-hidden rounded-[2rem] p-8 sm:p-12">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="eyebrow">Why us</p>
              <h2 id="uae-why" className="h-section mt-5">Why UAE clients work with us</h2>
              <p className="lede mt-4">
                Senior team, honest communication, and products already proven in Arabic-language education.
              </p>
            </div>
            <CheckList items={reasons} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Building something for the UAE market?"
        text="Tell us about your project and we will reply with clear next steps."
        whatsapp={wa}
      />
    </>
  );
}
