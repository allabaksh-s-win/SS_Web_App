import { logoutAction } from "./actions";

const STATUS_STYLES: Record<string, string> = {
  new: "border-brand-cyan/50 bg-brand-cyan/15 text-cyan-200",
  contacted: "border-sky-400/40 bg-sky-400/10 text-sky-200",
  discovery: "border-violet-400/40 bg-violet-400/10 text-violet-200",
  proposal: "border-brand-orange/50 bg-brand-orange/15 text-orange-200",
  negotiation: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  won: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  lost: "border-rose-400/40 bg-rose-400/10 text-rose-200",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLES[status] || "border-white/15 bg-white/5 text-mist"}`}
    >
      {status}
    </span>
  );
}

export function AdminHeader({ subtitle }: { subtitle: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">Admin CRM</p>
        <h1 className="h-section mt-3">
          Leads <span className="grad-text">pipeline</span>
        </h1>
        <p className="mt-2 text-sm text-mist">{subtitle}</p>
      </div>
      <form action={logoutAction}>
        <button type="submit" className="btn-ghost !px-5 !py-2.5 text-sm">
          Log out
        </button>
      </form>
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "error" | "ok" }) {
  const styles =
    tone === "error"
      ? "border-rose-400/40 bg-rose-400/10 text-rose-100"
      : tone === "ok"
        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-100"
        : "border-brand-cyan/40 bg-brand-cyan/10 text-cyan-50";
  return <div className={`rounded-2xl border px-5 py-4 text-sm leading-relaxed ${styles}`}>{children}</div>;
}
