import type { Metadata } from "next";
import { Suspense } from "react";
import LeadForm from "./LeadForm";
import { site, whatsappLink } from "@/lib/site";
import { CheckList, PageHero } from "../components/Shared";

export const metadata: Metadata = {
  title: "Start a Project",
  description:
    "Tell School Shaik about your web, SaaS, mobile, agentic AI, automation or cloud project. Serving clients globally from our India head office.",
};

export default function StartAProjectPage() {
  const wa = whatsappLink();
  return (
    <>
      <PageHero eyebrow="Start a project" title={<>Tell us what you are <span className="grad-text">building</span></>}>
        <p>
          Tell us what you are building. We will reply with honest next steps, a clear plan and costs
          checked before anything billable is created.
        </p>
      </PageHero>

      <section className="shell grid items-start gap-6 pb-24 lg:grid-cols-[0.85fr_1.15fr] md:pb-32">
        <aside className="glass relative overflow-hidden rounded-[2rem] p-8 sm:p-10 lg:sticky lg:top-32">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative">
            <div className="logo-stage rounded-3xl px-5 py-9">
              {/* Original School Shaik logo, used exactly as supplied. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/school-shaik-logo.svg" alt="School Shaik" width={854} height={507} className="logo-img mx-auto aspect-[854/507] h-auto w-full max-w-sm" />
            </div>
            <h2 className="mt-8 text-2xl font-extrabold text-white">What happens next</h2>
            <div className="mt-6">
              <CheckList
                items={[
                  "We review your enquiry and reply with clear next steps",
                  "You get an honest plan, timeline and cost picture",
                  "Costs are checked before anything billable is created",
                  "No spam — your details are only used to reply",
                ]}
              />
            </div>
            {wa ? (
              <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost mt-8 w-full">
                Prefer chat? WhatsApp {site.whatsappDisplay}
              </a>
            ) : null}
          </div>
        </aside>

        <div className="glass rounded-[2rem] p-8 sm:p-10">
          <Suspense fallback={<p className="text-mist">Loading form...</p>}>
            <LeadForm />
          </Suspense>
        </div>
      </section>
    </>
  );
}
