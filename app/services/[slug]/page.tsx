import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { services } from "@/lib/data";
import { whatsappLink } from "@/lib/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  return { title: service.title, description: service.short };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();
  const wa = whatsappLink(`Hello School Shaik, I am interested in ${service.title}.`);
  const others = services.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-orange">
        <Link href="/services" className="hover:underline">Services</Link>
      </p>
      <h1 className="mt-2 text-4xl font-bold text-brand-deep">{service.title}</h1>
      <p className="mt-5 max-w-3xl text-lg text-slate-700">{service.intro}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section aria-labelledby="includes-heading" className="rounded-2xl border border-slate-200 p-6">
          <h2 id="includes-heading" className="text-xl font-semibold text-brand-deep">What is included</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
            {service.includes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
        <section aria-labelledby="outcomes-heading" className="rounded-2xl bg-slate-50 p-6">
          <h2 id="outcomes-heading" className="text-xl font-semibold text-brand-deep">What you get</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
            {service.outcomes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      </div>

      <div className="brand-gradient mt-12 rounded-3xl p-8 text-white">
        <h2 className="text-2xl font-bold">Discuss {service.title.toLowerCase()} for your business</h2>
        <p className="mt-2 text-white/90">Tell us your goal and timeline. We will reply with clear next steps.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/start-a-project?service=${service.slug}`} className="cta-gradient rounded-lg px-6 py-3 font-semibold text-white">
            Start a Project
          </Link>
          {wa ? (
            <a href={wa} target="_blank" rel="noreferrer" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-deep">
              Chat on WhatsApp
            </a>
          ) : null}
        </div>
      </div>

      <h2 className="mt-14 text-2xl font-bold text-brand-deep">Related services</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {others.map((s) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className="rounded-2xl border border-slate-200 p-5 hover:border-brand-cyan">
            <h3 className="font-semibold text-brand-deep">{s.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{s.short}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
