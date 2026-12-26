import type { Metadata } from "next";
import { PageHero } from "../components/Shared";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <>
      <PageHero eyebrow="Admin" title={<>Admin <span className="grad-text">CRM</span></>} />
      <section className="shell pb-24 md:pb-32">
        <div className="glass relative max-w-3xl overflow-hidden rounded-[2rem] p-8 sm:p-12">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative">
            <span className="chip">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange shadow-[0_0_10px_rgba(236,129,36,1)]" aria-hidden="true" />
              Next build step
            </span>
            <p className="mt-6 leading-relaxed text-mist">
              The CRM login is the next build step. It will use Better Auth running in this app, with
              users, leads, clients and projects stored in Neon Postgres.
            </p>
            <p className="mt-4 leading-relaxed text-mist">
              Until then, website enquiries are delivered by email and saved to the Neon{" "}
              <code className="rounded-md border border-white/12 bg-ink-2 px-1.5 py-0.5 font-semibold text-brand-cyan">leads</code> table once the environment variables
              in <code className="rounded-md border border-white/12 bg-ink-2 px-1.5 py-0.5 font-semibold text-brand-cyan">.env.example</code> are configured. See the
              README for setup steps.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
