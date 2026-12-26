import type { Metadata } from "next";
import Link from "next/link";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Software Development for UAE Businesses",
  description:
    "School Shaik Private Limited helps UAE businesses with web apps, SaaS, agentic AI, automation and cloud architecture. Head office in India, serving the UAE with time-zone overlap and Arabic product experience.",
};

export default function UaePage() {
  const wa = whatsappLink("Hello School Shaik, I am based in the UAE and would like to discuss a project.");
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-orange">UAE focus</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-bold text-brand-deep">
        Software development for UAE businesses
      </h1>
      <p className="mt-5 max-w-3xl text-lg text-slate-700">
        School Shaik Private Limited is headquartered in India and works with clients in the UAE and
        globally. We are transparent about that: you get a full-stack development team and cloud
        architects with strong time-zone overlap with the UAE, clear communication, and experience
        building Arabic-language products such as Taqaddum Assessments.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-brand-deep">For schools &amp; education</h2>
          <p className="mt-2 text-slate-600">
            Assessment platforms, school systems and parent communication — proven by Taqaddum
            Assessments, SkoolSy and ObjectiveSy.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-brand-deep">For growing businesses</h2>
          <p className="mt-2 text-slate-600">
            Websites that win enquiries, CRM and WhatsApp systems so no lead is lost, and automation
            that removes repetitive work.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-brand-deep">For product founders</h2>
          <p className="mt-2 text-slate-600">
            SaaS and mobile products from MVP to scale, with cloud architecture designed for cost and
            reliability from day one.
          </p>
        </article>
      </div>

      <section className="mt-12 rounded-2xl bg-slate-50 p-8" aria-labelledby="uae-why">
        <h2 id="uae-why" className="text-2xl font-bold text-brand-deep">Why UAE clients work with us</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
          <li>Time-zone overlap for same-day communication and demos</li>
          <li>Arabic product experience, including Arabic assessment workflows</li>
          <li>WhatsApp-first customer communication, done the compliant way</li>
          <li>Costs checked before billable cloud resources are created</li>
          <li>One accountable team: developers, cloud architects and product thinking</li>
        </ul>
      </section>

      <div className="brand-gradient mt-12 rounded-3xl p-8 text-white">
        <h2 className="text-2xl font-bold">Building something for the UAE market?</h2>
        <p className="mt-2 text-white/90">Tell us about your project and we will reply with clear next steps.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/start-a-project" className="cta-gradient rounded-lg px-6 py-3 font-semibold text-white">Start a Project</Link>
          {wa ? (
            <a href={wa} target="_blank" rel="noreferrer" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-deep">Chat on WhatsApp</a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
