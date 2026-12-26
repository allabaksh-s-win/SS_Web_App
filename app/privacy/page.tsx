import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy", description: "Privacy policy for School Shaik Private Limited." };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-brand-deep">Privacy Policy</h1>
      <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
        Draft placeholder — please have this reviewed for India (DPDP Act) and your client markets
        before launch.
      </p>
      <div className="mt-6 space-y-4 text-slate-700">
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
  );
}
