import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms", description: "Terms for using the School Shaik website." };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-brand-deep">Terms</h1>
      <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
        Draft placeholder — please have this reviewed before launch. Project work is governed by
        the signed agreement for each engagement.
      </p>
      <div className="mt-6 space-y-4 text-slate-700">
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
  );
}
