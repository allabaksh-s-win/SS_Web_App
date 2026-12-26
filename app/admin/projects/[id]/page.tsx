import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured, formatDate } from "@/lib/leads";
import { getProject, listActivities, listClientOptions, type Activity } from "@/lib/crm";
import { updateProjectAction } from "../../crm-actions";
import { AdminHeader, DbNotice, Field, SavedErrorNotices, StatusBadge } from "../../components";
import { ActivityForm, ActivityList, ProjectFields } from "../../crm-forms";

export const metadata: Metadata = { title: "Admin — Project", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { id: idRaw } = await params;
  const { saved, error } = await searchParams;
  const id = Number(idRaw);
  if (!Number.isInteger(id) || id <= 0) notFound();

  let project = null;
  let activities: Activity[] = [];
  let clients: Array<{ id: number; name: string; company: string | null }> = [];
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      project = await getProject(id);
      if (project) {
        [activities, clients] = await Promise.all([listActivities({ projectId: id }), listClientOptions()]);
      }
    } catch { dbError = true; }
  }
  if (!dbError && !project) notFound();
  const back = `/admin/projects/${id}`;

  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader active="projects" title="Project" accent="detail" subtitle="Status, dates, budget, notes and follow-ups." />
      <Link href="/admin/projects" className="mt-6 inline-block text-sm font-bold text-brand-cyan hover:text-white">← All projects</Link>
      <SavedErrorNotices saved={saved} error={error} />
      {dbError || !project ? <DbNotice /> : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="glass h-fit rounded-3xl p-7 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-white">{project.name}</h2>
                <p className="mt-1 text-sm text-mist">{project.service || "Service not set"} · created {formatDate(project.created_at)}</p>
              </div>
              <StatusBadge status={project.status} />
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              <Field label="Client">{project.client_id
                ? <Link className="text-brand-cyan hover:text-white" href={`/admin/clients/${project.client_id}`}>
                    {project.client_company || project.client_name}</Link>
                : "—"}</Field>
              <Field label="Source lead">{project.lead_id
                ? <Link className="text-brand-cyan hover:text-white" href={`/admin/leads/${project.lead_id}`}>
                    {project.lead_name || `Lead #${project.lead_id}`}</Link>
                : "—"}</Field>
              <Field label="Budget">{project.budget}</Field>
              <Field label="Start date">{project.start_date ? formatDate(project.start_date) : "—"}</Field>
              <Field label="Target date">{project.target_date ? formatDate(project.target_date) : "—"}</Field>
              <Field label="Updated">{formatDate(project.updated_at)}</Field>
            </dl>
            {project.notes && (
              <p className="mt-7 whitespace-pre-wrap rounded-2xl border border-white/10 bg-ink-2/70 p-5 text-sm leading-relaxed text-frost">{project.notes}</p>
            )}
            <details className="mt-8 border-t border-white/10 pt-6" open={error !== undefined}>
              <summary className="cursor-pointer font-extrabold text-white">Edit project</summary>
              <form action={updateProjectAction} className="mt-5 space-y-4">
                <input type="hidden" name="projectId" value={project.id} />
                <ProjectFields project={project} clients={clients} />
                <button type="submit" className="btn-primary !px-7 !py-3">Save project</button>
                <p className="text-xs text-mist">Projects are never deleted — set status to delivered or cancelled to archive.</p>
              </form>
            </details>
          </div>
          <div className="glass h-fit rounded-3xl p-7">
            <h3 className="text-lg font-extrabold text-white">Notes &amp; activities</h3>
            <ActivityForm returnTo={back} projectId={project.id} clientId={project.client_id ?? undefined} />
            <ActivityList activities={activities} returnTo={back} />
          </div>
        </div>
      )}
    </section>
  );
}
