import type { Metadata } from "next";
import { PageHero } from "../components/Shared";

export const metadata: Metadata = { title: "Privacy Policy", description: "Privacy policy for School Shaik Private Limited." };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title={<>Privacy <span className="grad-text">Policy</span></>} />
      <section className="shell pb-24 md:pb-32">
        <div className="glass max-w-3xl rounded-[2rem] p-8 sm:p-12">
          <p className="rounded-2xl border border-brand-orange/40 bg-brand-orange/10 p-5 font-semibold leading-relaxed text-orange-100">
            Draft placeholder — please have this reviewed for India (DPDP Act) and your client markets
            before launch.
          </p>
          <div className="prose-dark mt-8 space-y-5">
            <p>
              School Shaik Private Limited collects the details you submit through our enquiry form
              (name, company, email, WhatsApp number, country and project details) only to respond to
              your enquiry and manage our client relationship.
            </p>
            <p>
              We do not sell personal data. Enquiry data is stored with our service providers for
              hosting, database and email delivery, and retained only as long as needed for business
              and legal purposes.
            </p>
            <p>
              You may request access to, correction of, or deletion of your personal data by contacting
              us through the Start a Project page.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
