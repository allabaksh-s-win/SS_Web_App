import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "School Shaik Private Limited is an India-headquartered software consultancy with full-stack developers and cloud architects, serving the UAE and clients globally.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold text-brand-deep">About School Shaik</h1>
      <p className="mt-5 text-lg text-slate-700">
        School Shaik Private Limited is a software consultancy headquartered in India. We help
        businesses in the UAE and globally build web applications, SaaS products, mobile apps,
        agentic AI and automation systems, and the cloud architecture underneath them.
      </p>
      <p className="mt-4 text-slate-700">
        Our team includes full-stack developers and cloud architects, so design, development,
        deployment and support stay with one accountable team. We have built education platforms
        including Taqaddum Assessments (Arabic assessment), the SkoolSy Platform with ObjectiveSy,
        and the AES App, as well as Book Any Boat.
      </p>
      <h2 className="mt-10 text-2xl font-bold text-brand-deep">How we work</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
        <li>Clear scope, timeline and cost before work begins</li>
        <li>Costs checked before billable cloud resources are created</li>
        <li>Weekly demos and transparent progress reporting</li>
        <li>Human approval and audit trails in every AI system we ship</li>
        <li>Support after launch, not just delivery</li>
      </ul>
      <Link href="/start-a-project" className="cta-gradient mt-10 inline-block rounded-lg px-6 py-3 font-semibold text-white">
        Start a Project
      </Link>
    </div>
  );
}
