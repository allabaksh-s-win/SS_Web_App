import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured, formatDate, type Lead } from "@/lib/leads";
import { dueActivities, dueLeadFollowUps, type Activity } from "@/lib/crm";
import { markActivityDoneAction } from "../crm-actions";
import { AdminHeader, DbNotice, SavedErrorNotices, StatusBadge, statusLabel } from "../components";

export const metadata: Metadata = { title: "Admin — Follow-ups", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

function dueLabel(dateStr: string | null): { text: string; overdue: boolean } {
  if (!dateStr) return { text: "—", overdue: false };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  const days = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (days < 0) return { text: `${formatDate(dateStr)} · ${-days}d overdue`, overdue: true };
  if (days === 0) return { text: `${formatDate(dateStr)} · today`, overdue: false };
  return { text: `${formatDate(dateStr)} · in ${days}d`, overdue: false };
}

export default async function FollowUpsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { saved, error } = await searchParams;
  let leads: Lead[] = []; let activities: Activity[] = [];
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      [leads, activities] = await Promise.all([dueLeadFollowUps(), dueActivities()]);
    } catch { dbError = true; }
  }

  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader active="follow-ups" title="Follow-ups" accent="due"
        subtitle="Lead follow-ups and scheduled activities due today, overdue, or within the next 7 days." />
      <SavedErrorNotices saved={saved} error={error} />
      {dbError ? <DbNotice /> : (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="glass rounded-3xl p-7">
            <h2 className="text-lg font-extrabold text-white">Lead follow-ups ({leads.length})</h2>
            <ul className="mt-5 space-y-4">
              {leads.map((lead) => {
                const due = dueLabel(lead.next_follow_up);
                return (
                  <li key={lead.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link href={`/admin/leads/${lead.id}`} className="font-bold text-white hover:text-brand-cyan">
                        {lead.company || lead.name}
                      </Link>
                      <StatusBadge status={lead.status} />
                    </div>
                    <p className="mt-1 text-sm text-mist">
                      {lead.name}{lead.service ? ` · ${lead.service}` : ""}{lead.owner ? ` · owner ${lead.owner}` : ""}
                    </p>
                    <p className={`mt-2 text-sm font-bold ${due.overdue ? "text-rose-300" : "text-brand-cyan"}`}>{due.text}</p>
                  </li>
                );
              })}
              {leads.length === 0 && <li className="text-sm text-mist">No lead follow-ups due in the next 7 days.</li>}
            </ul>
          </div>

          <div className="glass rounded-3xl p-7">
            <h2 className="text-lg font-extrabold text-white">Scheduled activities ({activities.length})</h2>
            <ul className="mt-5 space-y-4">
              {activities.map((a) => {
                const due = dueLabel(a.due_date);
                const href = a.project_id ? `/admin/projects/${a.project_id}`
                  : a.client_id ? `/admin/clients/${a.client_id}`
                  : a.lead_id ? `/admin/leads/${a.lead_id}` : null;
                const who = a.project_name || a.client_company || a.client_name || a.lead_name;
                return (
                  <li key={a.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                    <p className="whitespace-pre-wrap text-sm font-semibold leading-relaxed text-frost">{a.summary}</p>
                    <p className="mt-2 text-xs text-mist">
                      {statusLabel(a.type)}{who ? " · " : ""}
                      {who && href ? <Link href={href} className="font-bold text-brand-cyan hover:text-white">{who}</Link> : who}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <span className={`text-sm font-bold ${due.overdue ? "text-rose-300" : "text-brand-cyan"}`}>{due.text}</span>
                      <form action={markActivityDoneAction}>
                        <input type="hidden" name="activityId" value={a.id} />
                        <input type="hidden" name="returnTo" value="/admin/follow-ups" />
                        <button type="submit" className="btn-ghost !px-4 !py-2 text-sm">Mark done</button>
                      </form>
                    </div>
                  </li>
                );
              })}
              {activities.length === 0 && <li className="text-sm text-mist">No scheduled activities due in the next 7 days. Add one from a lead, client or project page with a follow-up date.</li>}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
