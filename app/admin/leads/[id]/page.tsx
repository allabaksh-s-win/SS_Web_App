import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { LEAD_STATUSES, dbConfigured, formatDate, formatDateTime, getLead } from "@/lib/leads";
import { updateLeadAction } from "../../actions";
import { convertLeadAction } from "../../crm-actions";
import { findConvertedClient, listActivities, type Activity } from "@/lib/crm";
import { ActivityForm, ActivityList } from "../../crm-forms";
import { AdminHeader, Notice, StatusBadge } from "../../components";

export const metadata: Metadata = { title: "Admin — Lead", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-wider text-mist">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-white">{children || "—"}</dd>
    </div>
  );
}

export default async function LeadDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { id: idRaw } = await params;
  const { saved, error } = await searchParams;
  const id = Number(idRaw);
  if (!Number.isInteger(id) || id <= 0) notFound();

  let lead = null;
  let notes: Activity[] = [];
  let converted: { clientId: number; projectId: number | null } | null = null;
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      lead = await getLead(id);
      if (lead) [notes, converted] = await Promise.all([listActivities({ leadId: id }), findConvertedClient(id)]);
    } catch {
      dbError = true;
    }
  }
  if (!dbError && !lead) notFound();

  const waDigits = lead?.whatsapp?.replace(/\D/g, "") || "";
  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader subtitle="Lead detail, pipeline update and notes." />
      <Link href="/admin" className="mt-6 inline-block text-sm font-bold text-brand-cyan hover:text-white">← All leads</Link>

      {saved && <div className="mt-5 max-w-3xl"><Notice tone="ok">{saved === "note" ? "Note added." : saved === "done" ? "Marked done." : "Lead updated."}</Notice></div>}
      {error && (
        <div className="mt-5 max-w-3xl">
          <Notice tone="error">
            {error === "db" ? "Database error — change was not saved. Please try again."
              : error === "date" ? "Please enter a valid follow-up date."
              : error === "note" ? "Please write a note first."
              : error === "confirm" ? "Please tick the confirmation box to convert this lead."
              : "Please check the values and try again."}
          </Notice>
        </div>
      )}

      {dbError || !lead ? (
        <div className="mt-8 max-w-3xl"><Notice tone="error">Could not load this lead. Check DATABASE_URL / Neon, then refresh.</Notice></div>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="glass rounded-3xl p-7 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-white">{lead.name}</h2>
                <p className="mt-1 text-sm text-mist">{lead.company || "No company given"} · received {formatDateTime(lead.created_at)}</p>
              </div>
              <StatusBadge status={lead.status} />
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              <Field label="Email"><a className="text-brand-cyan hover:text-white" href={`mailto:${lead.email}`}>{lead.email}</a></Field>
              <Field label="WhatsApp">{lead.whatsapp || "—"}</Field>
              <Field label="Country">{lead.country}</Field>
              <Field label="Service">{lead.service}</Field>
              <Field label="Budget">{lead.budget}</Field>
              <Field label="Timeline">{lead.timeline}</Field>
              <Field label="Source">{lead.source}</Field>
              <Field label="Owner">{lead.owner}</Field>
              <Field label="Next follow-up">{lead.next_follow_up ? formatDate(lead.next_follow_up) : "—"}</Field>
            </dl>
            <div className="mt-8">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-mist">Message</h3>
              <p className="mt-2 whitespace-pre-wrap rounded-2xl border border-white/10 bg-ink-2/70 p-5 text-sm leading-relaxed text-frost">
                {lead.message || "—"}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`mailto:${lead.email}?subject=${encodeURIComponent("Re: your School Shaik enquiry")}`} className="btn-blue !px-6 !py-3">Email lead</a>
              {waDigits && (
                <a
                  href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${lead.name}, thank you for your enquiry to School Shaik. `)}`}
                  target="_blank" rel="noreferrer" className="btn-primary !px-6 !py-3"
                >
                  WhatsApp lead
                </a>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <form action={updateLeadAction} className="glass rounded-3xl p-7">
              <h3 className="text-lg font-extrabold text-white">Update pipeline</h3>
              <input type="hidden" name="leadId" value={lead.id} />
              <div className="mt-5 space-y-4">
                <div>
                  <label className="label" htmlFor="status">Status</label>
                  <select className="input" id="status" name="status" defaultValue={lead.status}>
                    {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="owner">Owner</label>
                  <input className="input" id="owner" name="owner" defaultValue={lead.owner || ""} maxLength={80} placeholder="Who is handling this lead?" />
                </div>
                <div>
                  <label className="label" htmlFor="nextFollowUp">Next follow-up</label>
                  <input className="input" id="nextFollowUp" name="nextFollowUp" type="date" defaultValue={lead.next_follow_up || ""} />
                </div>
                <button type="submit" className="btn-primary w-full">Save update</button>
              </div>
            </form>

            <div className="glass rounded-3xl border !border-emerald-400/30 p-7">
              <h3 className="text-lg font-extrabold text-white">Convert to client</h3>
              {converted ? (
                <div className="mt-3 space-y-3 text-sm text-mist">
                  <p>This lead has already been converted.</p>
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/admin/clients/${converted.clientId}`} className="btn-blue !px-5 !py-2.5">View client</Link>
                    {converted.projectId && (
                      <Link href={`/admin/projects/${converted.projectId}`} className="btn-ghost !px-5 !py-2.5">View project</Link>
                    )}
                  </div>
                </div>
              ) : (
                <form action={convertLeadAction} className="mt-4 space-y-4">
                  <input type="hidden" name="leadId" value={lead.id} />
                  <p className="text-sm leading-relaxed text-mist">
                    Creates a client from this lead{lead.status !== "won" ? " and marks the lead won" : ""}.
                    An existing client with the same email/company is reused instead of duplicated.
                  </p>
                  <label className="flex items-start gap-2.5 text-sm text-frost">
                    <input type="checkbox" name="createProject" value="yes" defaultChecked className="mt-0.5 h-4 w-4 accent-orange-500" />
                    Also create a project from this enquiry
                  </label>
                  <div>
                    <label className="label" htmlFor="projectName">Project name (optional)</label>
                    <input className="input" id="projectName" name="projectName" maxLength={200}
                      placeholder={`${lead.company || lead.name} — ${lead.service || "New project"}`} />
                  </div>
                  <label className="flex items-start gap-2.5 text-sm text-frost">
                    <input type="checkbox" name="confirm" value="yes" required className="mt-0.5 h-4 w-4 accent-orange-500" />
                    Confirm conversion
                  </label>
                  <button type="submit" className="btn-primary w-full">Convert lead to client</button>
                </form>
              )}
            </div>

            <div className="glass rounded-3xl p-7">
              <h3 className="text-lg font-extrabold text-white">Notes &amp; activities</h3>
              <ActivityForm returnTo={`/admin/leads/${lead.id}`} leadId={lead.id} />
              <ActivityList activities={notes} returnTo={`/admin/leads/${lead.id}`} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
