import Link from "next/link";

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden pb-14 pt-36 md:pb-20 md:pt-44">
      <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-brand-cyan/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-brand-orange/10 blur-3xl" aria-hidden="true" />
      <div className="shell relative">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h-display mt-6 max-w-4xl">{title}</h1>
        {children ? <div className="lede mt-6 max-w-3xl">{children}</div> : null}
      </div>
    </section>
  );
}

export function CtaBand({
  title,
  text,
  whatsapp,
  serviceSlug,
}: {
  title: string;
  text: string;
  whatsapp?: string | null;
  serviceSlug?: string;
}) {
  return (
    <section className="shell pb-24 md:pb-32">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/12 px-8 py-12 sm:px-12 md:py-16">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-deep/90 via-[#123a63]/90 to-brand-cyan/60" aria-hidden="true" />
        <div className="grid-bg absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-orange/40 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-3xl">
          <p className="eyebrow !text-white/85">Next step</p>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{title}</h2>
          <p className="mt-4 leading-relaxed text-white/85">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={serviceSlug ? `/start-a-project?service=${serviceSlug}` : "/start-a-project"} className="btn-primary">
              Start a Project <span aria-hidden="true">→</span>
            </Link>
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-ghost !border-white/30 !bg-white/10">
                Chat on WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CheckList({ items, orange = false }: { items: string[]; orange?: boolean }) {
  return (
    <ul className="space-y-3.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed text-slate-200">
          <span className={`tick ${orange ? "tick-orange" : ""}`} aria-hidden="true">✓</span>
          {item}
        </li>
      ))}
    </ul>
  );
}
