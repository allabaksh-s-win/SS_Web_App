import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold text-brand-deep">Admin CRM</h1>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8">
        <p className="text-slate-700">
          The CRM login is the next build step. It will use Better Auth running in this app, with
          users, leads, clients and projects stored in Neon Postgres.
        </p>
        <p className="mt-3 text-slate-700">
          Until then, website enquiries are delivered by email and saved to the Neon{" "}
          <code className="rounded bg-white px-1">leads</code> table once the environment variables
          in <code className="rounded bg-white px-1">.env.example</code> are configured. See the
          README for setup steps.
        </p>
      </div>
    </div>
  );
}
