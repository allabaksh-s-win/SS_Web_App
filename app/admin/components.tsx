import Link from "next/link";
import { logoutAction } from "./actions";

const STATUS_STYLES: Record<string, string> = {
  new: "border-brand-cyan/50 bg-brand-cyan/15 text-cyan-200",
  contacted: "border-sky-400/40 bg-sky-400/10 text-sky-200",
  discovery: "border-violet-400/40 bg-violet-400/10 text-violet-200",
  proposal: "border-brand-orange/50 bg-brand-orange/15 text-orange-200",
  negotiation: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  won: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  lost: "border-rose-400/40 bg-rose-400/10 text-rose-200",
  active: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  inactive: "border-white/20 bg-white/5 text-mist",
  in_progress: "border-brand-cyan/50 bg-brand-cyan/15 text-cyan-200",
  review: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  delivered: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  support: "border-sky-400/40 bg-sky-400/10 text-sky-200",
  cancelled: "border-rose-400/40 bg-rose-400/10 text-rose-200",
  not_started: "border-white/20 bg-white/5 text-mist",
  draft: "border-violet-400/40 bg-violet-400/10 text-violet-200",
  sent: "border-amber-400/40 bg-amber-400/10 text-amber-200",
  signed: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  pending: "border-white/20 bg-white/5 text-mist",
  done: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  blocked: "border-rose-400/40 bg-rose-400/10 text-rose-200",
  invoiced: "border-sky-400/40 bg-sky-400/10 text-sky-200",
  paid: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  overdue: "border-rose-400/50 bg-rose-400/15 text-rose-200",
};

export function statusLabel(status: string): string {
  return status.replaceAll("_", " ");
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLES[status] || "border-white/15 bg-white/5 text-mist"}`}
    >
      {statusLabel(status)}
    </span>
  );
}

export type AdminTab = "leads" | "clients" | "projects" | "invoices" | "follow-ups";
const TABS: Array<{ key: AdminTab; href: string; label: string }> = [
  { key: "leads", href: "/admin", label: "Dashboard · Leads" },
  { key: "clients", href: "/admin/clients", label: "Clients" },
  { key: "projects", href: "/admin/projects", label: "Projects" },
  { key: "invoices", href: "/admin/invoices", label: "Invoices" },
  { key: "follow-ups", href: "/admin/follow-ups", label: "Follow-ups" },
];

export function AdminNav({ active }: { active: AdminTab }) {
  return (
    <nav aria-label="Admin CRM" className="mt-7 flex flex-wrap gap-2">
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={active === tab.key ? "page" : undefined}
          className={
            active === tab.key
              ? "rounded-full border border-brand-orange/60 bg-brand-orange/15 px-5 py-2.5 text-sm font-bold text-white"
              : "rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-bold text-mist transition hover:border-brand-cyan/50 hover:text-white"
          }
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

export function AdminHeader({
  subtitle,
  title = "Leads",
  accent = "pipeline",
  active = "leads",
}: {
  subtitle: string;
  title?: string;
  accent?: string;
  active?: AdminTab;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin CRM</p>
          <h1 className="h-section mt-3">
            {title} <span className="grad-text">{accent}</span>
          </h1>
          <p className="mt-2 text-sm text-mist">{subtitle}</p>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="btn-ghost !px-5 !py-2.5 text-sm">
            Log out
          </button>
        </form>
      </div>
      <AdminNav active={active} />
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

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-wider text-mist">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-white">{children || "—"}</dd>
    </div>
  );
}

export function DbNotice() {
  return (
    <div className="mt-8 max-w-3xl">
      <Notice tone="error">
        Database not configured or unavailable: set <strong>DATABASE_URL</strong> (Neon connection
        string) in Amplify environment variables and redeploy, then refresh.
      </Notice>
    </div>
  );
}

export function SavedErrorNotices({ saved, error }: { saved?: string; error?: string }) {
  const savedText: Record<string, string> = {
    "1": "Saved.", note: "Note added.", created: "Created.", converted: "Lead converted to client.",
    deleted: "Deleted.", done: "Marked done.",
    imported: "Initial projects imported (existing ones were skipped — safe to click again).",
  };
  const errorText: Record<string, string> = {
    db: "Database error — change was not saved. Please try again.",
    date: "Please enter valid dates (target date must not be before start date).",
    note: "Please write a note first.",
    name: "Please enter a name.",
    email: "Please enter a valid email address.",
    confirm: "Please tick the confirmation box to continue.",
    status: "Please choose a valid status.",
    client: "Please choose a valid client.",
    title: "Please enter a title / label.",
    amount: "Please enter a valid amount (0 or more).",
    currency: "Currency must be a 3-letter code, e.g. USD, INR, AED.",
    progress: "Progress must be a whole number from 0 to 100.",
    url: "Document links must be valid https:// URLs.",
    filetype: "Invoice file must be a PDF, PNG or JPG.",
    filesize: "Invoice file is too large — maximum 3 MB.",
    project: "Please choose a valid project.",
  };
  return (
    <>
      {saved && <div className="mt-5 max-w-3xl"><Notice tone="ok">{savedText[saved] || "Saved."}</Notice></div>}
      {error && <div className="mt-5 max-w-3xl"><Notice tone="error">{errorText[error] || "Please check the values and try again."}</Notice></div>}
    </>
  );
}

export function Pagination({ page, pages, total, label, hrefFor }: {
  page: number; pages: number; total: number; label: string; hrefFor: (p: number) => string;
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-mist">
      <span>{total} {label}{total === 1 ? "" : "s"}{pages > 1 ? ` · page ${page} of ${pages}` : ""}</span>
      {pages > 1 && (
        <span className="flex gap-2">
          {page > 1 && <Link href={hrefFor(page - 1)} className="btn-ghost !px-4 !py-2">← Prev</Link>}
          {page < pages && <Link href={hrefFor(page + 1)} className="btn-ghost !px-4 !py-2">Next →</Link>}
        </span>
      )}
    </div>
  );
}
