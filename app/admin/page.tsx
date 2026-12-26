import type { Metadata } from "next";
import Link from "next/link";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { LEAD_STATUSES, dbConfigured, formatDate, leadStats, listLeads, type Lead } from "@/lib/leads";
import { clientStats, deliveryStats, followUpCounts, formatMoney, projectStats, type DeliveryStats } from "@/lib/crm";
import { loginAction } from "./actions";
import { importInitialProjectsAction } from "./crm-actions";
import { AdminHeader, Notice, SavedErrorNotices, StatusBadge } from "./components";

export const metadata: Metadata = { title: "Admin — Leads", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;
type Search = { q?: string; status?: string; page?: string; error?: string; saved?: string };

function LoginView({ error }: { error?: string }) {
  const configured = adminConfigured();
  return (
    <section className="shell py-16 md:py-24">
      <div className="glass relative mx-auto max-w-md overflow-hidden rounded-[2rem] p-8 sm:p-10">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow">Admin CRM</p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
            Sign in to your <span className="grad-text">CRM</span>
          </h1>
          {!configured ? (
            <div className="mt-6">
              <Notice tone="error">
                Admin is not configured yet. In AWS Amplify → App settings → Environment variables, set{" "}
                <strong>ADMIN_PASSWORD</strong> (strong password, 10+ characters) and{" "}
                <strong>ADMIN_SESSION_SECRET</strong> (long random secret, 16+ characters), then redeploy.
                Access stays locked until both are set.
              </Notice>
            </div>
          ) : (
            <>
              {error === "invalid" && <div className="mt-6"><Notice tone="error">Incorrect password. Please try again.</Notice></div>}
              {error === "locked" && <div className="mt-6"><Notice tone="error">Too many attempts. Please wait 10 minutes and try again.</Notice></div>}
              <form action={loginAction} className="mt-7 space-y-4">
                <div>
                  <label className="label" htmlFor="password">Admin password</label>
                  <input className="input" id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
                </div>
                <button type="submit" className="btn-primary w-full">Sign in</button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function LeadRow({ lead }: { lead: Lead }) {
  return (
    <tr className="border-t border-white/10 transition hover:bg-white/[0.03]">
      <td className="px-4 py-3.5">
        <Link href={`/admin/leads/${lead.id}`} className="font-bold text-white hover:text-brand-cyan">{lead.name}</Link>
        <div className="text-xs text-mist">{lead.company || lead.email}</div>
      </td>
      <td className="hidden px-4 py-3.5 text-sm text-mist md:table-cell">{lead.service || "—"}</td>
      <td className="hidden px-4 py-3.5 text-sm text-mist lg:table-cell">{lead.country || "—"}</td>
      <td className="hidden px-4 py-3.5 text-sm text-mist sm:table-cell">{lead.budget || "—"}</td>
      <td className="px-4 py-3.5"><StatusBadge status={lead.status} /></td>
      <td className="hidden px-4 py-3.5 text-sm text-mist md:table-cell">{formatDate(lead.created_at)}</td>
    </tr>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  if (!(await isAdmin())) return <LoginView error={params.error} />;
  const q = (params.q || "").trim().slice(0, 120);
  const status = (LEAD_STATUSES as readonly string[]).includes(params.status || "") ? params.status! : "";
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));
  let stats: { total: number; byStatus: Record<string, number> } | null = null;
  let leads: Lead[] = [];
  let total = 0;
  let dbError = false;
  let crm: { clients: number; activeProjects: number; due: number } | null = null;
  let delivery: DeliveryStats | null = null;
  if (dbConfigured()) {
    try {
      const [leadResult, clientsResult, projectsResult, followUps, deliveryResult] = await Promise.all([
        Promise.all([leadStats(), listLeads({ q, status, page, pageSize: PAGE_SIZE })]),
        clientStats(), projectStats(), followUpCounts(), deliveryStats(),
      ]);
      delivery = deliveryResult;
      [stats, { leads, total }] = leadResult;
      crm = {
        clients: clientsResult.byStatus.active ?? 0,
        activeProjects: projectsResult.active,
        due: followUps.leadsDue + followUps.activitiesDue,
      };
    } catch { dbError = true; }
  }
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => `/admin?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), page: String(p) })}`;
  const exportQs = new URLSearchParams({ ...(q && { q }), ...(status && { status }) }).toString();
  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader subtitle="Website enquiries from the Start a Project form, newest first." />
      <SavedErrorNotices saved={params.saved} error={params.error} />
      {dbConfigured() && !dbError && (
        <div className="glass mt-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-5">
          <div className="max-w-2xl">
            <h2 className="font-extrabold text-white">Initial projects</h2>
            <p className="mt-1 text-sm text-mist">
              One click adds SkoolSy (own product, 75%), Taqaddum Assessments (support),
              Book Any Boat, EngineersHive, AES App (60%) and GBS Content Development.
              Amounts and payments are entered privately in the CRM afterwards.
              Safe to click again — existing projects are skipped.
            </p>
          </div>
          <form action={importInitialProjectsAction}>
            <button type="submit" className="btn-primary !px-6 !py-3">Import initial projects</button>
          </form>
        </div>
      )}
      {!dbConfigured() ? (
        <div className="mt-8 max-w-3xl"><Notice tone="error">Database not configured: set <strong>DATABASE_URL</strong> (Neon connection string) in Amplify environment variables and redeploy. Leads cannot be shown until then.</Notice></div>
      ) : dbError ? (
        <div className="mt-8 max-w-3xl"><Notice tone="error">Could not load leads from the database right now. Check DATABASE_URL is correct and the Neon project is awake, then refresh.</Notice></div>
      ) : (
        <>
          {crm && (
            <div className="mt-9 grid gap-3 sm:grid-cols-3">
              <Link href="/admin/clients" className="glass rounded-3xl px-6 py-5 transition hover:border-brand-cyan/50">
                <div className="text-3xl font-black text-white">{crm.clients}</div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">Active clients →</div>
              </Link>
              <Link href="/admin/projects" className="glass rounded-3xl px-6 py-5 transition hover:border-brand-cyan/50">
                <div className="text-3xl font-black text-white">{crm.activeProjects}</div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">Active projects →</div>
              </Link>
              <Link href="/admin/follow-ups" className={`glass rounded-3xl px-6 py-5 transition hover:border-brand-orange/60 ${crm.due > 0 ? "!border-brand-orange/60" : ""}`}>
                <div className="text-3xl font-black text-white">{crm.due}</div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">Follow-ups due / overdue →</div>
              </Link>
            </div>
          )}
          {delivery && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Link href="/admin/projects?status=in_progress" className="glass rounded-3xl px-6 py-5 transition hover:border-brand-cyan/50">
                <div className="text-3xl font-black text-white">{delivery.workInProgress}</div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">Work in progress (in progress + review) →</div>
              </Link>
              <Link href="/admin/projects" className={`glass rounded-3xl px-6 py-5 transition hover:border-brand-orange/60 ${delivery.milestonesOverdue > 0 ? "!border-rose-400/60" : ""}`}>
                <div className="text-3xl font-black text-white">{delivery.milestonesDueSoon}</div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">
                  Milestones due ≤7 days{delivery.milestonesOverdue > 0 ? ` · ${delivery.milestonesOverdue} overdue` : ""} →
                </div>
              </Link>
              <Link href="/admin/projects" className={`glass rounded-3xl px-6 py-5 transition hover:border-brand-orange/60 ${delivery.paymentsOverdue > 0 ? "!border-rose-400/60" : ""}`}>
                <div className="text-3xl font-black text-white">{delivery.paymentsOverdue}</div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">Payments overdue →</div>
              </Link>
              <Link href="/admin/projects" className="glass rounded-3xl px-6 py-5 transition hover:border-brand-cyan/50">
                <div className="text-xl font-black leading-snug text-white">
                  {delivery.outstandingByCurrency.length
                    ? delivery.outstandingByCurrency.map((r) => formatMoney(r.amount, r.currency)).join(" · ")
                    : formatMoney(0)}
                </div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">Payments outstanding →</div>
              </Link>
            </div>
          )}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            <Link href="/admin" className="glass rounded-2xl px-4 py-3.5 transition hover:border-brand-cyan/50">
              <div className="text-2xl font-black text-white">{stats?.total ?? 0}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-mist">Total</div>
            </Link>
            {LEAD_STATUSES.map((s) => (
              <Link key={s} href={`/admin?status=${s}`} className={`glass rounded-2xl px-4 py-3.5 transition hover:border-brand-cyan/50 ${status === s ? "!border-brand-orange/60" : ""}`}>
                <div className="text-2xl font-black text-white">{stats?.byStatus[s] ?? 0}</div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-mist">{s}</div>
              </Link>
            ))}
          </div>
          <form method="get" className="mt-7 flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1">
              <label className="label" htmlFor="q">Search</label>
              <input className="input" id="q" name="q" defaultValue={q} placeholder="Name, company, email, country, service…" />
            </div>
            <div>
              <label className="label" htmlFor="status">Status</label>
              <select className="input" id="status" name="status" defaultValue={status}>
                <option value="">All statuses</option>
                {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <button type="submit" className="btn-blue !px-6 !py-3">Filter</button>
            {(q || status) && <Link href="/admin" className="btn-ghost !px-5 !py-3">Clear</Link>}
            <a href={`/admin/export${exportQs ? `?${exportQs}` : ""}`} className="btn-ghost !px-5 !py-3">Export CSV</a>
          </form>
          <div className="glass mt-6 overflow-x-auto rounded-3xl">
            <table className="w-full min-w-[560px] text-left">
              <thead><tr className="text-[11px] font-bold uppercase tracking-wider text-mist">
                <th className="px-4 py-3.5">Lead</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Service</th>
                <th className="hidden px-4 py-3.5 lg:table-cell">Country</th>
                <th className="hidden px-4 py-3.5 sm:table-cell">Budget</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Received</th>
              </tr></thead>
              <tbody>
                {leads.map((lead) => <LeadRow key={lead.id} lead={lead} />)}
                {leads.length === 0 && (
                  <tr className="border-t border-white/10"><td colSpan={6} className="px-4 py-10 text-center text-sm text-mist">
                    {q || status ? "No leads match this filter." : "No leads yet. New Start a Project enquiries will appear here."}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-mist">
            <span>Showing {leads.length} of {total} lead{total === 1 ? "" : "s"}{pages > 1 ? ` · page ${page} of ${pages}` : ""}</span>
            {pages > 1 && <span className="flex gap-2">
              {page > 1 && <Link href={qs(page - 1)} className="btn-ghost !px-4 !py-2">← Prev</Link>}
              {page < pages && <Link href={qs(page + 1)} className="btn-ghost !px-4 !py-2">Next →</Link>}
            </span>}
          </div>
        </>
      )}
    </section>
  );
}
