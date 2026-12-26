import type { Metadata } from "next";
import { Suspense } from "react";
import LeadForm from "./LeadForm";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Start a Project",
  description:
    "Tell School Shaik about your web, SaaS, mobile, agentic AI, automation or cloud project. Serving the UAE and clients globally from our India head office.",
};

export default function StartAProjectPage() {
  const wa = whatsappLink();
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold text-brand-deep">Start a project</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Tell us what you are building. We will reply with honest next steps, a clear plan and costs
        checked before anything billable is created.
        {wa ? (
          <>
            {" "}Prefer chat?{" "}
            <a href={wa} target="_blank" rel="noreferrer" className="font-semibold text-brand-deep underline">
              Message us on WhatsApp
            </a>
            .
          </>
        ) : null}
      </p>
      <div className="mt-10">
        <Suspense fallback={<p className="text-slate-600">Loading form...</p>}>
          <LeadForm />
        </Suspense>
      </div>
    </div>
  );
}
