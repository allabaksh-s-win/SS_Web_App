import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured, formatDate } from "@/lib/leads";
import { CLIENT_STATUSES, clientStats, listClients, type Client } from "@/lib/crm";
import { createClientAction } from "../crm-actions";
import { AdminHeader, DbNotice, Pagination, SavedErrorNotices, StatusBadge, statusLabel } from "../components";
import { ClientFields } from "../crm-forms";

export const metadata: Metadata = { title: "Admin — Clients", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;
type Search = { q?: string; status?: string; page?: string; saved?: string; error?: string };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Search> }) {
  if (!(await isAdmin())) redirect("/admin");
  const params = await searchParams;
  const q = (params.q || "").trim().slice(0, 120);
  const status = (CLIENT_STATUSES as readonly string[]).includes(params.status || "") ? params.status! : "";
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));
  let clients: Client[] = []; let total = 0;
  let stats: { total: number; byStatus: Record<string, number> } | null = null;
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      [stats, { clients, total }] = await Promise.all([
        clientStats(), listClients({ q, status, page, pageSize: PAGE_SIZE }),
      ]);
    } catch { dbError = true; }
  }
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => `/admin/clients?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), page: String(p) })}`;
  const exportQs = new URLSearchParams({ ...(q && { q }), ...(status && { status }) }).toString();

  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader active="clients" title="Clients" accent="CRM"
        subtitle="Won customers and accounts. Convert a lead to a client from its lead page, or add one manually." />
      <SavedErrorNotices saved={params.saved} error={params.error} />
      {dbError ? <DbNotice /> : (
        <>
          <div className="mt-9 grid grid-cols-3 gap-3 sm:max-w-xl">
            <Link href="/admin/clients" className="glass rounded-2xl px-4 py-3.5 transition hover:border-brand-cyan/50">
              <div className="text-2xl font-black text-white">{stats?.total ?? 0}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-mist">Total</div>
            </Link>
            {CLIENT_STATUSES.map((s) => (
              <Link key={s} href={`/admin/clients?status=${s}`}
                className={`glass rounded-2xl px-4 py-3.5 transition hover:border-brand-cyan/50 ${status === s ? "!border-brand-orange/60" : ""}`}>
                <div className="text-2xl font-black text-white">{stats?.byStatus[s] ?? 0}</div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-mist">{statusLabel(s)}</div>
              </Link>
            ))}
          </div>

          <form method="get" className="mt-7 flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1">
              <label className="label" htmlFor="q">Search</label>
              <input className="input" id="q" name="q" defaultValue={q} placeholder="Name, company, email, country…" />
            </div>
            <div>
              <label className="label" htmlFor="status">Status</label>
              <select className="input" id="status" name="status" defaultValue={status}>
                <option value="">All statuses</option>
                {CLIENT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>
            <button type="submit" className="btn-blue !px-6 !py-3">Filter</button>
            {(q || status) && <Link href="/admin/clients" className="btn-ghost !px-5 !py-3">Clear</Link>}
            <a href={`/admin/clients/export${exportQs ? `?${exportQs}` : ""}`} className="btn-ghost !px-5 !py-3">Export CSV</a>
          </form>

          <details className="glass mt-6 rounded-3xl p-6 sm:p-7">
            <summary className="cursor-pointer text-base font-extrabold text-white">+ Add client manually</summary>
            <form action={createClientAction} className="mt-5 space-y-4">
              <ClientFields />
              <button type="submit" className="btn-primary !px-7 !py-3">Add client</button>
            </form>
          </details>

          <div className="glass mt-6 overflow-x-auto rounded-3xl">
            <table className="w-full min-w-[560px] text-left">
              <thead><tr className="text-[11px] font-bold uppercase tracking-wider text-mist">
                <th className="px-4 py-3.5">Client</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Country</th>
                <th className="hidden px-4 py-3.5 sm:table-cell">Projects</th>
                <th className="hidden px-4 py-3.5 lg:table-cell">Contacts</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Updated</th>
              </tr></thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id} className="border-t border-white/10 transition hover:bg-white/[0.03]">
                    <td className="px-4 py-3.5">
                      <Link href={`/admin/clients/${c.id}`} className="font-bold text-white hover:text-brand-cyan">
                        {c.company || c.name}
                      </Link>
                      <div className="text-xs text-mist">{c.company ? c.name : c.email || "—"}</div>
                    </td>
                    <td className="hidden px-4 py-3.5 text-sm text-mist md:table-cell">{c.country || "—"}</td>
                    <td className="hidden px-4 py-3.5 text-sm text-mist sm:table-cell">{c.project_count ?? 0}</td>
                    <td className="hidden px-4 py-3.5 text-sm text-mist lg:table-cell">{c.contact_count ?? 0}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={c.status} /></td>
                    <td className="hidden px-4 py-3.5 text-sm text-mist md:table-cell">{formatDate(c.updated_at)}</td>
                  </tr>
                ))}
                {clients.length === 0 && (
                  <tr className="border-t border-white/10"><td colSpan={6} className="px-4 py-10 text-center text-sm text-mist">
                    {q || status ? "No clients match this filter." : "No clients yet. Convert a won lead or add a client above."}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} total={total} label="client" hrefFor={qs} />
        </>
      )}
    </section>
  );
}
