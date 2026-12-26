import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our Work",
  description:
    "Products built by School Shaik: Taqaddum Assessments, SkoolSy Platform including ObjectiveSy, AES App and Book Any Boat.",
};

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-4xl font-bold text-brand-deep">Our work</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Platforms and apps we have built across education and marketplaces. Product links and
        screenshots will be added here as they are approved for publication.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {products.map((p) => (
          <article key={p.name} className="rounded-2xl border border-slate-200 p-6 shadow-sm">
            {/* TODO: replace with product screenshot when provided. */}
            <div className="brand-gradient flex h-40 items-center justify-center rounded-xl text-center text-white" aria-hidden="true">
              <span className="px-4 text-xl font-bold">{p.name}</span>
            </div>
            <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-brand-orange">{p.sector}</p>
            <h2 className="mt-1 text-2xl font-semibold text-brand-deep">{p.name}</h2>
            <p className="font-medium text-slate-700">{p.tagline}</p>
            <p className="mt-2 text-slate-600">{p.description}</p>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noreferrer" className="mt-4 inline-block font-medium text-brand-ember">
                Visit product →
              </a>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Link coming soon.</p>
            )}
          </article>
        ))}
      </div>
      <div className="mt-12 rounded-3xl bg-slate-50 p-8">
        <h2 className="text-2xl font-bold text-brand-deep">Want a product like these?</h2>
        <p className="mt-2 text-slate-600">Tell us what you are building and we will suggest the right approach.</p>
        <Link href="/start-a-project" className="cta-gradient mt-5 inline-block rounded-lg px-6 py-3 font-semibold text-white">
          Start a Project
        </Link>
      </div>
    </div>
  );
}
