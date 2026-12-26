import type { Metadata } from "next";
import { PageHero } from "../components/Shared";

export const metadata: Metadata = { title: "Terms", description: "Terms for using the School Shaik website." };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title={<>Terms</>} />
      <section className="shell pb-24 md:pb-32">
        <div className="glass max-w-3xl rounded-[2rem] p-8 sm:p-12">
          <p className="rounded-2xl border border-brand-orange/40 bg-brand-orange/10 p-5 font-semibold leading-relaxed text-orange-100">
            Draft placeholder — please have this reviewed before launch. Project work is governed by
            the signed agreement for each engagement.
          </p>
          <div className="prose-dark mt-8 space-y-5">
            <p>
              This website describes the services of School Shaik Private Limited. Content is provided
              for general information and does not form a contract.
            </p>
            <p>
              Any project, pricing or timeline discussed through this site is confirmed only in a
              written proposal or agreement signed by both parties.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
