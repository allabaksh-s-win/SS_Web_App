import Link from "next/link";
import { formatDate, formatDateTime } from "@/lib/leads";
import {
  ACTIVITY_TYPES, CLIENT_STATUSES, PROJECT_STATUSES, effectiveProgress, formatMoney,
  isOverdueDate, money, type Activity, type Client, type Project,
} from "@/lib/crm";
import { addActivityAction, markActivityDoneAction } from "./crm-actions";
import { StatusBadge, statusLabel } from "./components";

type ClientOption = { id: number; name: string; company: string | null };
export const clientLabel = (c: ClientOption) => (c.company ? `${c.company} (${c.name})` : c.name);

export function ClientFields({ client }: { client?: Client }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div><label className="label" htmlFor="c-name">Name *</label>
        <input className="input" id="c-name" name="name" required maxLength={160} defaultValue={client?.name || ""} /></div>
      <div><label className="label" htmlFor="c-company">Company</label>
        <input className="input" id="c-company" name="company" maxLength={200} defaultValue={client?.company || ""} /></div>
      <div><label className="label" htmlFor="c-email">Email</label>
        <input className="input" id="c-email" name="email" type="email" maxLength={200} defaultValue={client?.email || ""} /></div>
      <div><label className="label" htmlFor="c-whatsapp">WhatsApp</label>
        <input className="input" id="c-whatsapp" name="whatsapp" maxLength={40} placeholder="+91…" defaultValue={client?.whatsapp || ""} /></div>
      <div><label className="label" htmlFor="c-country">Country</label>
        <input className="input" id="c-country" name="country" maxLength={100} defaultValue={client?.country || ""} /></div>
      <div><label className="label" htmlFor="c-status">Status</label>
        <select className="input" id="c-status" name="status" defaultValue={client?.status || "active"}>
          {CLIENT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="c-notes">Notes</label>
        <textarea className="input" id="c-notes" name="notes" rows={3} maxLength={4000} defaultValue={client?.notes || ""} /></div>
    </div>
  );
}

export function ProjectFields({ project, clients, presetClientId }: {
  project?: Project; clients: ClientOption[]; presetClientId?: number;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><label className="label" htmlFor="p-name">Project name *</label>
        <input className="input" id="p-name" name="name" required maxLength={200} defaultValue={project?.name || ""} /></div>
      <div><label className="label" htmlFor="p-client">Client</label>
        <select className="input" id="p-client" name="clientId" defaultValue={project?.client_id ?? presetClientId ?? ""}>
          <option value="">No client yet</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{clientLabel(c)}</option>)}
        </select></div>
      <div><label className="label" htmlFor="p-service">Service</label>
        <input className="input" id="p-service" name="service" maxLength={160} placeholder="SaaS, agentic AI, web app…" defaultValue={project?.service || ""} /></div>
      <div><label className="label" htmlFor="p-status">Status</label>
        <select className="input" id="p-status" name="status" defaultValue={project?.status || "discovery"}>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select></div>
      <div><label className="label" htmlFor="p-budget">Budget</label>
        <input className="input" id="p-budget" name="budget" maxLength={120} defaultValue={project?.budget || ""} /></div>
      <div><label className="label" htmlFor="p-start">Start date</label>
        <input className="input" id="p-start" name="startDate" type="date" defaultValue={project?.start_date || ""} /></div>
      <div><label className="label" htmlFor="p-target">Target date</label>
        <input className="input" id="p-target" name="targetDate" type="date" defaultValue={project?.target_date || ""} /></div>
      <div><label className="label" htmlFor="p-total">Contract total</label>
        <input className="input" id="p-total" name="totalAmount" type="number" min="0" step="0.01"
          placeholder="Contract total" defaultValue={project?.total_amount ?? ""} /></div>
      <div><label className="label" htmlFor="p-currency">Currency</label>
        <input className="input" id="p-currency" name="currency" maxLength={3}
          placeholder="USD" defaultValue={project?.currency || "USD"} /></div>
      <div><label className="label" htmlFor="p-progress">Manual progress %</label>
        <input className="input" id="p-progress" name="progressPercent" type="number" min="0" max="100" step="1"
          defaultValue={project?.progress_percent ?? 0} />
        <p className="mt-1 text-xs text-mist">Used when no milestones exist; milestones auto-calculate progress.</p></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="p-notes">Notes</label>
        <textarea className="input" id="p-notes" name="notes" rows={3} maxLength={4000} defaultValue={project?.notes || ""} /></div>
    </div>
  );
}

export function ActivityForm({ returnTo, leadId, clientId, projectId }: {
  returnTo: string; leadId?: number; clientId?: number; projectId?: number;
}) {
  return (
    <form action={addActivityAction} className="mt-4 space-y-3">
      <input type="hidden" name="returnTo" value={returnTo} />
      {leadId && <input type="hidden" name="leadId" value={leadId} />}
      {clientId && <input type="hidden" name="clientId" value={clientId} />}
      {projectId && <input type="hidden" name="projectId" value={projectId} />}
      <div>
        <label className="label" htmlFor={`summary-${returnTo}`}>Add note / activity</label>
        <textarea className="input" id={`summary-${returnTo}`} name="summary" rows={3} maxLength={2000} required
          placeholder="Call outcome, requirement, next step…" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor={`type-${returnTo}`}>Type</label>
          <select className="input" id={`type-${returnTo}`} name="type" defaultValue="note">
            {ACTIVITY_TYPES.map((t) => <option key={t} value={t}>{statusLabel(t)}</option>)}
          </select></div>
        <div><label className="label" htmlFor={`due-${returnTo}`}>Follow-up due</label>
          <input className="input" id={`due-${returnTo}`} name="dueDate" type="date" /></div>
      </div>
      <button type="submit" className="btn-ghost w-full !py-3">Add activity</button>
    </form>
  );
}

export function ActivityList({ activities, returnTo }: { activities: Activity[]; returnTo: string }) {
  if (activities.length === 0) return <p className="mt-5 text-sm text-mist">No notes or activities yet.</p>;
  return (
    <ul className="mt-6 space-y-4">
      {activities.map((a) => (
        <li key={a.id} className="border-l-2 border-brand-cyan/50 pl-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-frost">{a.summary}</p>
          <p className="mt-1 text-xs text-mist">
            {statusLabel(a.type)} · {formatDateTime(a.created_at)}
            {a.due_date && <> · due {formatDate(a.due_date)}{a.done ? " · done" : ""}</>}
          </p>
          {!a.done && a.due_date && (
            <form action={markActivityDoneAction} className="mt-2">
              <input type="hidden" name="activityId" value={a.id} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <button type="submit" className="text-xs font-bold text-brand-cyan hover:text-white">Mark done</button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ContactLinks({ email, whatsapp, name }: { email?: string | null; whatsapp?: string | null; name: string }) {
  const digits = whatsapp?.replace(/\D/g, "") || "";
  return (
    <div className="flex flex-wrap gap-3">
      {email && <a href={`mailto:${email}`} className="btn-blue !px-6 !py-3">Email</a>}
      {digits && (
        <a href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${name}, `)}`}
          target="_blank" rel="noreferrer" className="btn-primary !px-6 !py-3">WhatsApp</a>
      )}
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-2" aria-label={`Progress ${v}%`}>
      <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10 sm:w-32">
        <div className="h-full rounded-full bg-gradient-to-r from-brand-cyan to-brand-orange" style={{ width: `${v}%` }} />
      </div>
      <span className="text-xs font-bold text-white">{v}%</span>
    </div>
  );
}

export function ProjectRow({ project }: { project: Project }) {
  const outstanding = money(project.payment_outstanding);
  const overdueCount = project.payment_overdue_count ?? 0;
  const nextOverdue = isOverdueDate(project.next_milestone_due)
    && project.status !== "delivered" && project.status !== "cancelled";
  return (
    <tr className="border-t border-white/10 transition hover:bg-white/[0.03]">
      <td className="px-4 py-3.5">
        <Link href={`/admin/projects/${project.id}`} className="font-bold text-white hover:text-brand-cyan">{project.name}</Link>
        <div className="text-xs text-mist">{project.service || "—"}</div>
        <div className="mt-2"><ProgressBar value={effectiveProgress(project)} /></div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wide text-mist">Contract</span>
          <StatusBadge status={project.contract_status || "not_started"} />
          <span className="text-[11px] font-bold uppercase tracking-wide text-mist">SOW</span>
          <StatusBadge status={project.sow_status || "not_started"} />
        </div>
      </td>
      <td className="hidden px-4 py-3.5 text-sm text-mist md:table-cell">
        {project.client_id
          ? <Link href={`/admin/clients/${project.client_id}`} className="hover:text-brand-cyan">{project.client_company || project.client_name}</Link>
          : "—"}
      </td>
      <td className="px-4 py-3.5"><StatusBadge status={project.status} /></td>
      <td className="hidden px-4 py-3.5 text-sm sm:table-cell">
        {outstanding > 0
          ? <span className={overdueCount > 0 ? "font-bold text-rose-300" : "text-mist"}>
              {formatMoney(outstanding, project.currency)} outstanding
              {overdueCount > 0 && <> · {overdueCount} overdue</>}
            </span>
          : <span className="text-mist">{project.total_amount != null
              ? `${formatMoney(project.total_amount, project.currency)} total`
              : project.budget || "—"}</span>}
      </td>
      <td className="hidden px-4 py-3.5 text-sm lg:table-cell">
        {project.next_milestone_title
          ? <span className={nextOverdue ? "font-bold text-rose-300" : "text-mist"}>
              {project.next_milestone_title}
              {project.next_milestone_due && <> · {formatDate(project.next_milestone_due)}{nextOverdue ? " (overdue)" : ""}</>}
            </span>
          : <span className="text-mist">{project.target_date ? `Target ${formatDate(project.target_date)}` : "—"}</span>}
      </td>
    </tr>
  );
}
