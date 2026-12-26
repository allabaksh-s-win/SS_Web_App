import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { services } from "@/lib/data";
import { whatsappLink } from "@/lib/site";
import { CheckList, CtaBand, PageHero } from "../../components/Shared";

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
    <>
      <PageHero eyebrow="Services" title={service.title}>
        <p>{service.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3.5">
          <Link href={`/start-a-project?service=${service.slug}`} className="btn-primary">
            Start a Project <span aria-hidden="true">→</span>
          </Link>
          {wa ? (
            <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost">Chat on WhatsApp</a>
          ) : (
            <Link href="/services" className="btn-ghost">All services</Link>
          )}
        </div>
      </PageHero>

      <section className="shell grid gap-5 pb-20 md:grid-cols-2 md:pb-24">
        <div className="glass rounded-[2rem] p-8 sm:p-10">
          <p className="eyebrow">Scope</p>
          <h2 className="mt-4 text-2xl font-extrabold text-white">What is included</h2>
          <div className="mt-6"><CheckList items={service.includes} /></div>
        </div>
        <div className="glass rounded-[2rem] p-8 sm:p-10">
          <p className="eyebrow">Outcome</p>
          <h2 className="mt-4 text-2xl font-extrabold text-white">What you get</h2>
          <div className="mt-6"><CheckList items={service.outcomes} orange /></div>
        </div>
      </section>

      <section className="shell pb-24 md:pb-28" aria-labelledby="related-heading">
        <p className="eyebrow">Keep exploring</p>
        <h2 id="related-heading" className="h-section mt-5">Related services</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {others.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`} className="card group block">
              <h3 className="text-lg font-extrabold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{s.short}</p>
              <span className="mt-5 inline-block text-sm font-bold text-brand-orange transition group-hover:translate-x-1">Learn more →</span>
            </Link>
          ))}
        </div>
      </section>

      <CtaBand
        title={`Discuss ${service.title.toLowerCase()} for your business`}
        text="Tell us your goal and timeline. We will reply with clear next steps."
        whatsapp={wa}
        serviceSlug={service.slug}
      />
    </>
  );
}
