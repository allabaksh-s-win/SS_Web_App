import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured } from "@/lib/leads";
import {
  PROJECT_STATUSES, listClientOptions, listProjects, projectStats, type Project,
} from "@/lib/crm";
import { createProjectAction } from "../crm-actions";
import { AdminHeader, DbNotice, Pagination, SavedErrorNotices, statusLabel } from "../components";
import { ProjectFields, ProjectRow, clientLabel } from "../crm-forms";

export const metadata: Metadata = { title: "Admin — Projects", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;
type Search = { q?: string; status?: string; client?: string; page?: string; saved?: string; error?: string };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Search> }) {
  if (!(await isAdmin())) redirect("/admin");
  const params = await searchParams;
  const q = (params.q || "").trim().slice(0, 120);
  const status = (PROJECT_STATUSES as readonly string[]).includes(params.status || "") ? params.status! : "";
  const clientIdRaw = Number(params.client);
  const clientId = Number.isInteger(clientIdRaw) && clientIdRaw > 0 ? clientIdRaw : null;
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));
  let projects: Project[] = []; let total = 0;
  let stats: { total: number; byStatus: Record<string, number>; active: number } | null = null;
  let clients: Array<{ id: number; name: string; company: string | null }> = [];
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      [stats, clients, { projects, total }] = await Promise.all([
        projectStats(), listClientOptions(),
        listProjects({ q, status, clientId, page, pageSize: PAGE_SIZE }),
      ]);
    } catch { dbError = true; }
  }
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const base = { ...(q && { q }), ...(status && { status }), ...(clientId && { client: String(clientId) }) };
  const qs = (p: number) => `/admin/projects?${new URLSearchParams({ ...base, page: String(p) })}`;
  const exportQs = new URLSearchParams(base).toString();

  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader active="projects" title="Projects" accent="delivery"
        subtitle="Client projects from discovery to support. Archive by setting status to delivered or cancelled." />
      <SavedErrorNotices saved={params.saved} error={params.error} />
      {dbError ? <DbNotice /> : (
        <>
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-9">
            <Link href="/admin/projects" className="glass rounded-2xl px-4 py-3.5 transition hover:border-brand-cyan/50">
              <div className="text-2xl font-black text-white">{stats?.total ?? 0}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-mist">Total</div>
            </Link>
            <div className="glass rounded-2xl px-4 py-3.5">
              <div className="text-2xl font-black text-white">{stats?.active ?? 0}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-mist">Active</div>
            </div>
            {PROJECT_STATUSES.map((s) => (
              <Link key={s} href={`/admin/projects?status=${s}`}
                className={`glass rounded-2xl px-4 py-3.5 transition hover:border-brand-cyan/50 ${status === s ? "!border-brand-orange/60" : ""}`}>
                <div className="text-2xl font-black text-white">{stats?.byStatus[s] ?? 0}</div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-mist">{statusLabel(s)}</div>
              </Link>
            ))}
          </div>

          <form method="get" className="mt-7 flex flex-wrap items-end gap-3">
            <div className="min-w-52 flex-1">
              <label className="label" htmlFor="q">Search</label>
              <input className="input" id="q" name="q" defaultValue={q} placeholder="Project, service, client…" />
            </div>
            <div>
              <label className="label" htmlFor="status">Status</label>
              <select className="input" id="status" name="status" defaultValue={status}>
                <option value="">All statuses</option>
                {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="client">Client</label>
              <select className="input" id="client" name="client" defaultValue={clientId ?? ""}>
                <option value="">All clients</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{clientLabel(c)}</option>)}
              </select>
            </div>
            <button type="submit" className="btn-blue !px-6 !py-3">Filter</button>
            {(q || status || clientId) && <Link href="/admin/projects" className="btn-ghost !px-5 !py-3">Clear</Link>}
            <a href={`/admin/projects/export${exportQs ? `?${exportQs}` : ""}`} className="btn-ghost !px-5 !py-3">Export CSV</a>
          </form>

          <details className="glass mt-6 rounded-3xl p-6 sm:p-7">
            <summary className="cursor-pointer text-base font-extrabold text-white">+ Add project</summary>
            <form action={createProjectAction} className="mt-5 space-y-4">
              <ProjectFields clients={clients} />
              <button type="submit" className="btn-primary !px-7 !py-3">Add project</button>
            </form>
          </details>

          <div className="glass mt-6 overflow-x-auto rounded-3xl">
            <table className="w-full min-w-[560px] text-left">
              <thead><tr className="text-[11px] font-bold uppercase tracking-wider text-mist">
                <th className="px-4 py-3.5">Project</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Client</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="hidden px-4 py-3.5 sm:table-cell">Payments</th>
                <th className="hidden px-4 py-3.5 lg:table-cell">Next milestone</th>
              </tr></thead>
              <tbody>
                {projects.map((p) => <ProjectRow key={p.id} project={p} />)}
                {projects.length === 0 && (
                  <tr className="border-t border-white/10"><td colSpan={5} className="px-4 py-10 text-center text-sm text-mist">
                    {q || status || clientId ? "No projects match this filter." : "No projects yet. Convert a lead or add a project above."}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} total={total} label="project" hrefFor={qs} />
        </>
      )}
    </section>
  );
}
