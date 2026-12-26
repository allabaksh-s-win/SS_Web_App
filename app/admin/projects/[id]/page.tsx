import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured, formatDate } from "@/lib/leads";
import {
  DOC_STATUSES, MILESTONE_STATUSES, PAYMENT_STATUSES, effectiveProgress, formatMoney,
  getProject, isOverdueDate, listActivities, listClientOptions, listMilestones, listPayments,
  listProjectInvoices, money, paymentTotals,
  type Activity, type Invoice, type Milestone, type Payment, type Project,
} from "@/lib/crm";
import {
  createMilestoneAction, createPaymentAction, deleteMilestoneAction, deletePaymentAction,
  markMilestoneDoneAction, markPaymentPaidAction, updateContractAction, updateMilestoneAction,
  updatePaymentAction, updateProjectAction,
} from "../../crm-actions";
import { AdminHeader, DbNotice, Field, SavedErrorNotices, StatusBadge, statusLabel } from "../../components";
import { ActivityForm, ActivityList, ProgressBar, ProjectFields } from "../../crm-forms";

export const metadata: Metadata = { title: "Admin — Project", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "timeline", label: "Timeline & Milestones" },
  { key: "payments", label: "Payments" },
  { key: "contract", label: "Contract & SOW" },
  { key: "notes", label: "Notes" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

function MilestoneFields({ milestone, prefix }: { milestone?: Milestone; prefix: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor={`${prefix}-title`}>Milestone title *</label>
        <input className="input" id={`${prefix}-title`} name="title" required maxLength={200}
          placeholder="e.g. Design approval, MVP delivery, Go-live" defaultValue={milestone?.title || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-due`}>Due date</label>
        <input className="input" id={`${prefix}-due`} name="dueDate" type="date" defaultValue={milestone?.due_date || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-status`}>Status</label>
        <select className="input" id={`${prefix}-status`} name="status" defaultValue={milestone?.status || "pending"}>
          {MILESTONE_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-sort`}>Order</label>
        <input className="input" id={`${prefix}-sort`} name="sortOrder" type="number" step="1"
          defaultValue={milestone?.sort_order ?? 0} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor={`${prefix}-desc`}>Description / acceptance criteria</label>
        <textarea className="input" id={`${prefix}-desc`} name="description" rows={3} maxLength={4000}
          defaultValue={milestone?.description || ""} />
      </div>
    </div>
  );
}

function PaymentFields({ payment, prefix, currency }: { payment?: Payment; prefix: string; currency: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor={`${prefix}-label`}>Payment label *</label>
        <input className="input" id={`${prefix}-label`} name="label" required maxLength={200}
          placeholder="e.g. Advance 30%, Milestone 2, Final payment" defaultValue={payment?.label || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-amount`}>Amount *</label>
        <input className="input" id={`${prefix}-amount`} name="amount" type="number" min="0" step="0.01" required
          defaultValue={payment?.amount ?? ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-currency`}>Currency</label>
        <input className="input" id={`${prefix}-currency`} name="currency" maxLength={3}
          defaultValue={payment?.currency || currency || "USD"} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-due`}>Due date</label>
        <input className="input" id={`${prefix}-due`} name="dueDate" type="date" defaultValue={payment?.due_date || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-status`}>Status</label>
        <select className="input" id={`${prefix}-status`} name="status" defaultValue={payment?.status || "pending"}>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-paid`}>Paid date</label>
        <input className="input" id={`${prefix}-paid`} name="paidDate" type="date" defaultValue={payment?.paid_date || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-invoice`}>Invoice ref</label>
        <input className="input" id={`${prefix}-invoice`} name="invoiceRef" maxLength={120}
          defaultValue={payment?.invoice_ref || ""} />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor={`${prefix}-notes`}>Notes</label>
        <textarea className="input" id={`${prefix}-notes`} name="notes" rows={2} maxLength={4000}
          defaultValue={payment?.notes || ""} />
      </div>
    </div>
  );
}

export default async function ProjectDetailPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string; tab?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { id: idRaw } = await params;
  const { saved, error, tab: tabRaw } = await searchParams;
  const id = Number(idRaw);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const tab: TabKey = TABS.some((t) => t.key === tabRaw) ? (tabRaw as TabKey) : "overview";

  let project: Project | null = null;
  let activities: Activity[] = [];
  let milestones: Milestone[] = [];
  let payments: Payment[] = [];
  let invoices: Invoice[] = [];
  let clients: Array<{ id: number; name: string; company: string | null }> = [];
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      project = await getProject(id);
      if (project) {
        [activities, clients, milestones, payments, invoices] = await Promise.all([
          listActivities({ projectId: id }), listClientOptions(),
          listMilestones(id), listPayments(id), listProjectInvoices(id),
        ]);
      }
    } catch { dbError = true; }
  }
  if (!dbError && !project) notFound();
  const back = `/admin/projects/${id}`;
  const totals = paymentTotals(payments);
  const progress = project ? effectiveProgress(project) : 0;

  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader active="projects" title="Project" accent="delivery"
        subtitle="Timeline, milestones, payments, contract & SOW, and notes — all in one place." />
      <Link href="/admin/projects" className="mt-6 inline-block text-sm font-bold text-brand-cyan hover:text-white">← All projects (pipeline)</Link>
      <SavedErrorNotices saved={saved} error={error} />
      {dbError || !project ? <DbNotice /> : (
        <>
          <div className="glass mt-7 rounded-3xl p-7 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-white">{project.name}</h2>
                <p className="mt-1 text-sm text-mist">
                  {project.service || "Service not set"} ·{" "}
                  {project.client_id
                    ? <Link className="text-brand-cyan hover:text-white" href={`/admin/clients/${project.client_id}`}>
                        {project.client_company || project.client_name}</Link>
                    : "No client yet"}
                  {" "}· created {formatDate(project.created_at)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={project.status} />
                <span className="text-[11px] font-bold uppercase tracking-wide text-mist">Contract</span>
                <StatusBadge status={project.contract_status} />
                <span className="text-[11px] font-bold uppercase tracking-wide text-mist">SOW</span>
                <StatusBadge status={project.sow_status} />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
              <div>
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-mist">
                  Delivery progress{(project.milestone_total ?? 0) > 0
                    ? ` (${project.milestone_done}/${project.milestone_total} milestones)` : " (manual)"}
                </div>
                <ProgressBar value={progress} />
              </div>
              <div className="text-sm text-mist">
                Outstanding{" "}
                <strong className={totals.overdueCount > 0 ? "text-rose-300" : "text-white"}>
                  {formatMoney(totals.outstanding, project.currency)}
                </strong>
                {totals.overdueCount > 0 && <> · {totals.overdueCount} overdue</>}
              </div>
              {project.next_milestone_title && (
                <div className="text-sm text-mist">
                  Next milestone <strong className="text-white">{project.next_milestone_title}</strong>
                  {project.next_milestone_due && <> · {formatDate(project.next_milestone_due)}</>}
                </div>
              )}
            </div>
            <nav aria-label="Project sections" className="mt-7 flex flex-wrap gap-2 border-t border-white/10 pt-6">
              {TABS.map((t) => (
                <Link key={t.key} href={`${back}?tab=${t.key}`}
                  aria-current={tab === t.key ? "page" : undefined}
                  className={tab === t.key
                    ? "rounded-full border border-brand-orange/60 bg-brand-orange/15 px-5 py-2.5 text-sm font-bold text-white"
                    : "rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-bold text-mist transition hover:border-brand-cyan/50 hover:text-white"}>
                  {t.label}
                </Link>
              ))}
            </nav>
          </div>

          {tab === "overview" && (
            <div className="glass mt-6 rounded-3xl p-7 sm:p-9">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                <Field label="Client">{project.client_id
                  ? <Link className="text-brand-cyan hover:text-white" href={`/admin/clients/${project.client_id}`}>
                      {project.client_company || project.client_name}</Link>
                  : "—"}</Field>
                <Field label="Source lead">{project.lead_id
                  ? <Link className="text-brand-cyan hover:text-white" href={`/admin/leads/${project.lead_id}`}>
                      {project.lead_name || `Lead #${project.lead_id}`}</Link>
                  : "—"}</Field>
                <Field label="Contract total">{project.total_amount != null
                  ? formatMoney(project.total_amount, project.currency) : project.budget}</Field>
                <Field label="Paid so far">{formatMoney(totals.paid, project.currency)}</Field>
                <Field label="Outstanding">{formatMoney(totals.outstanding, project.currency)}</Field>
                <Field label="Start date">{project.start_date ? formatDate(project.start_date) : "—"}</Field>
                <Field label="Target date">{project.target_date ? formatDate(project.target_date) : "—"}</Field>
                <Field label="Contract">{statusLabel(project.contract_status)}
                  {project.contract_signed_date ? ` · ${formatDate(project.contract_signed_date)}` : ""}</Field>
                <Field label="SOW">{statusLabel(project.sow_status)}
                  {project.sow_agreed_date ? ` · ${formatDate(project.sow_agreed_date)}` : ""}</Field>
              </dl>
              {project.agreed_scope && (
                <div className="mt-7 rounded-2xl border border-white/10 bg-ink-2/70 p-5">
                  <h3 className="text-sm font-extrabold text-white">Agreed scope</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-frost">{project.agreed_scope}</p>
                </div>
              )}
              {project.notes && (
                <p className="mt-5 whitespace-pre-wrap rounded-2xl border border-white/10 bg-ink-2/70 p-5 text-sm leading-relaxed text-frost">{project.notes}</p>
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
          )}

          {tab === "timeline" && (
            <div className="glass mt-6 rounded-3xl p-7 sm:p-9">
              <h3 className="text-lg font-extrabold text-white">Timeline &amp; milestones</h3>
              <p className="mt-1 text-sm text-mist">
                {project.start_date ? `Start ${formatDate(project.start_date)}` : "No start date"}
                {project.target_date ? ` → target ${formatDate(project.target_date)}` : ""}
                {" "}· progress {progress}%{(project.milestone_total ?? 0) > 0
                  ? ` (${project.milestone_done}/${project.milestone_total} done)` : " (manual, add milestones to auto-track)"}
              </p>
              {milestones.length === 0 ? (
                <p className="mt-6 text-sm text-mist">No milestones yet. Add the delivery plan below — e.g. discovery, design, build, testing, go-live.</p>
              ) : (
                <ol className="relative mt-8 space-y-6 border-l-2 border-white/10 pl-8">
                  {milestones.map((m) => {
                    const overdue = m.status !== "done" && isOverdueDate(m.due_date);
                    return (
                      <li key={m.id} className="relative">
                        <span aria-hidden="true"
                          className={`absolute -left-[41px] top-1 h-4 w-4 rounded-full border-2 ${
                            m.status === "done" ? "border-emerald-400 bg-emerald-400/60"
                              : overdue ? "border-rose-400 bg-rose-400/60"
                              : m.status === "blocked" ? "border-rose-400 bg-transparent"
                              : m.status === "in_progress" ? "border-brand-cyan bg-brand-cyan/60"
                              : "border-white/40 bg-transparent"}`} />
                        <div className="flex flex-wrap items-center gap-3">
                          <h4 className={`font-extrabold ${m.status === "done" ? "text-mist line-through" : "text-white"}`}>{m.title}</h4>
                          <StatusBadge status={overdue ? "overdue" : m.status} />
                          {m.due_date && (
                            <span className={`text-xs font-bold ${overdue ? "text-rose-300" : "text-mist"}`}>
                              Due {formatDate(m.due_date)}{overdue ? " · overdue" : ""}
                            </span>
                          )}
                          {m.completed_at && <span className="text-xs text-mist">Done {formatDate(m.completed_at)}</span>}
                        </div>
                        {m.description && (
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-frost">{m.description}</p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-4">
                          {m.status !== "done" && (
                            <form action={markMilestoneDoneAction}>
                              <input type="hidden" name="projectId" value={project.id} />
                              <input type="hidden" name="milestoneId" value={m.id} />
                              <button type="submit" className="text-xs font-bold text-emerald-300 hover:text-white">Mark done</button>
                            </form>
                          )}
                          <details>
                            <summary className="cursor-pointer text-xs font-bold text-brand-cyan hover:text-white">Edit</summary>
                            <form action={updateMilestoneAction} className="mt-4 max-w-2xl space-y-4">
                              <input type="hidden" name="projectId" value={project.id} />
                              <input type="hidden" name="milestoneId" value={m.id} />
                              <MilestoneFields milestone={m} prefix={`ms-${m.id}`} />
                              <button type="submit" className="btn-blue !px-6 !py-2.5">Save milestone</button>
                            </form>
                            <form action={deleteMilestoneAction} className="mt-4 flex items-center gap-3">
                              <input type="hidden" name="projectId" value={project.id} />
                              <input type="hidden" name="milestoneId" value={m.id} />
                              <label className="flex items-center gap-2 text-xs text-mist">
                                <input type="checkbox" name="confirm" value="yes" /> Confirm delete
                              </label>
                              <button type="submit" className="text-xs font-bold text-rose-300 hover:text-white">Delete milestone</button>
                            </form>
                          </details>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
              <details className="mt-9 border-t border-white/10 pt-6" open={milestones.length === 0}>
                <summary className="cursor-pointer font-extrabold text-white">+ Add milestone</summary>
                <form action={createMilestoneAction} className="mt-5 max-w-2xl space-y-4">
                  <input type="hidden" name="projectId" value={project.id} />
                  <MilestoneFields prefix="ms-new" />
                  <button type="submit" className="btn-primary !px-7 !py-3">Add milestone</button>
                </form>
              </details>
            </div>
          )}

          {tab === "payments" && (
            <div className="glass mt-6 rounded-3xl p-7 sm:p-9">
              <h3 className="text-lg font-extrabold text-white">Payments</h3>
              <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
                {[
                  ["Contract total", project.total_amount != null ? formatMoney(project.total_amount, project.currency) : "—"],
                  ["Invoiced", formatMoney(totals.invoiced, project.currency)],
                  ["Paid", formatMoney(totals.paid, project.currency)],
                  ["Outstanding", formatMoney(totals.outstanding, project.currency)],
                  ["Overdue", totals.overdueCount > 0
                    ? `${formatMoney(totals.overdue, project.currency)} (${totals.overdueCount})` : formatMoney(0, project.currency)],
                ].map(([label, value]) => (
                  <div key={label} className={`rounded-2xl border px-4 py-3.5 ${
                    label === "Overdue" && totals.overdueCount > 0 ? "border-rose-400/50 bg-rose-400/10" : "border-white/10 bg-white/[0.03]"}`}>
                    <div className="text-lg font-black text-white">{value}</div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-mist">{label}</div>
                  </div>
                ))}
              </div>
              {project.payment_terms && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-ink-2/70 p-5">
                  <h4 className="text-sm font-extrabold text-white">Agreed payment terms</h4>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-frost">{project.payment_terms}</p>
                  <Link href={`${back}?tab=contract`} className="mt-3 inline-block text-xs font-bold text-brand-cyan hover:text-white">
                    Edit in Contract &amp; SOW →
                  </Link>
                </div>
              )}
              {payments.length === 0 ? (
                <p className="mt-6 text-sm text-mist">No payments scheduled yet. Add advance / milestone / final payments below.</p>
              ) : (
                <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full min-w-[640px] text-left">
                    <thead><tr className="text-[11px] font-bold uppercase tracking-wider text-mist">
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="hidden px-4 py-3 sm:table-cell">Due</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="hidden px-4 py-3 md:table-cell">Invoice / paid</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr></thead>
                    <tbody>
                      {payments.map((pay) => {
                        const overdue = pay.status === "overdue"
                          || ((pay.status === "pending" || pay.status === "invoiced") && isOverdueDate(pay.due_date));
                        return (
                          <tr key={pay.id} className="border-t border-white/10 align-top">
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-white">{pay.label}</div>
                              {pay.notes && <div className="mt-1 max-w-xs whitespace-pre-wrap text-xs text-mist">{pay.notes}</div>}
                            </td>
                            <td className="px-4 py-3.5 text-sm font-semibold text-white">
                              {formatMoney(money(pay.amount), pay.currency)}
                            </td>
                            <td className={`hidden px-4 py-3.5 text-sm sm:table-cell ${overdue ? "font-bold text-rose-300" : "text-mist"}`}>
                              {pay.due_date ? formatDate(pay.due_date) : "—"}{overdue ? " · overdue" : ""}
                            </td>
                            <td className="px-4 py-3.5"><StatusBadge status={overdue && pay.status !== "paid" ? "overdue" : pay.status} /></td>
                            <td className="hidden px-4 py-3.5 text-sm text-mist md:table-cell">
                              {pay.invoice_ref || "—"}
                              {pay.paid_date && <div className="text-xs">Paid {formatDate(pay.paid_date)}</div>}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex flex-col items-start gap-2">
                                {pay.status !== "paid" && pay.status !== "cancelled" && (
                                  <form action={markPaymentPaidAction}>
                                    <input type="hidden" name="projectId" value={project.id} />
                                    <input type="hidden" name="paymentId" value={pay.id} />
                                    <button type="submit" className="text-xs font-bold text-emerald-300 hover:text-white">Mark paid</button>
                                  </form>
                                )}
                                <details>
                                  <summary className="cursor-pointer text-xs font-bold text-brand-cyan hover:text-white">Edit</summary>
                                  <form action={updatePaymentAction} className="mt-4 w-[min(34rem,80vw)] space-y-4">
                                    <input type="hidden" name="projectId" value={project.id} />
                                    <input type="hidden" name="paymentId" value={pay.id} />
                                    <PaymentFields payment={pay} prefix={`pay-${pay.id}`} currency={project.currency} />
                                    <button type="submit" className="btn-blue !px-6 !py-2.5">Save payment</button>
                                  </form>
                                  <form action={deletePaymentAction} className="mt-4 flex items-center gap-3">
                                    <input type="hidden" name="projectId" value={project.id} />
                                    <input type="hidden" name="paymentId" value={pay.id} />
                                    <label className="flex items-center gap-2 text-xs text-mist">
                                      <input type="checkbox" name="confirm" value="yes" /> Confirm delete
                                    </label>
                                    <button type="submit" className="text-xs font-bold text-rose-300 hover:text-white">Delete payment</button>
                                  </form>
                                </details>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <details className="mt-8 border-t border-white/10 pt-6" open={payments.length === 0}>
                <summary className="cursor-pointer font-extrabold text-white">+ Add payment</summary>
                <form action={createPaymentAction} className="mt-5 max-w-2xl space-y-4">
                  <input type="hidden" name="projectId" value={project.id} />
                  <PaymentFields prefix="pay-new" currency={project.currency} />
                  <button type="submit" className="btn-primary !px-7 !py-3">Add payment</button>
                </form>
              </details>

              <div className="mt-10 border-t border-white/10 pt-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-extrabold text-white">Invoices for this project</h4>
                  <Link href={`/admin/invoices?project=${project.id}`}
                    className="text-xs font-bold text-brand-cyan hover:text-white">
                    Manage / upload invoices →
                  </Link>
                </div>
                {invoices.length === 0 ? (
                  <p className="mt-3 text-sm text-mist">
                    No invoices uploaded for this project yet. Add sent or paid invoices
                    (with the PDF/image) in the Invoices tab.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10">
                    {invoices.map((inv) => (
                      <li key={inv.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5">
                        <div className="min-w-48 flex-1">
                          <div className="font-bold text-white">{inv.title}</div>
                          <div className="text-xs text-mist">
                            {inv.invoice_number || `#${inv.id}`}
                            {inv.issued_date ? ` · issued ${formatDate(inv.issued_date)}` : ""}
                            {inv.due_date ? ` · due ${formatDate(inv.due_date)}` : ""}
                            {inv.paid_date ? ` · paid ${formatDate(inv.paid_date)}` : ""}
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-white">
                          {formatMoney(money(inv.amount), inv.currency)}
                        </span>
                        <StatusBadge status={inv.status} />
                        {inv.has_file && (
                          <a href={`/admin/invoices/${inv.id}/file`} target="_blank" rel="noreferrer"
                            className="text-xs font-bold text-brand-cyan hover:text-white">
                            View file
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === "contract" && (
            <div className="glass mt-6 rounded-3xl p-7 sm:p-9">
              <h3 className="text-lg font-extrabold text-white">Contract &amp; SOW agreed</h3>
              <p className="mt-1 text-sm text-mist">
                Record what was agreed with the client. Store document links (https) to the signed
                contract / SOW — e.g. Google Drive — rather than uploading files here.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {project.contract_url && (
                  <a href={project.contract_url} target="_blank" rel="noreferrer" className="btn-blue !px-6 !py-3">Open contract ↗</a>
                )}
                {project.sow_url && (
                  <a href={project.sow_url} target="_blank" rel="noreferrer" className="btn-ghost !px-6 !py-3">Open SOW ↗</a>
                )}
              </div>
              <form action={updateContractAction} className="mt-7 space-y-5">
                <input type="hidden" name="projectId" value={project.id} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="contractStatus">Contract status</label>
                    <select className="input" id="contractStatus" name="contractStatus" defaultValue={project.contract_status}>
                      {DOC_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="contractSignedDate">Contract signed date</label>
                    <input className="input" id="contractSignedDate" name="contractSignedDate" type="date"
                      defaultValue={project.contract_signed_date || ""} />
                  </div>
                  <div>
                    <label className="label" htmlFor="sowStatus">SOW status</label>
                    <select className="input" id="sowStatus" name="sowStatus" defaultValue={project.sow_status}>
                      {DOC_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="sowAgreedDate">SOW agreed date</label>
                    <input className="input" id="sowAgreedDate" name="sowAgreedDate" type="date"
                      defaultValue={project.sow_agreed_date || ""} />
                  </div>
                  <div>
                    <label className="label" htmlFor="contractUrl">Contract document URL (https)</label>
                    <input className="input" id="contractUrl" name="contractUrl" type="url" maxLength={1000}
                      placeholder="https://…" defaultValue={project.contract_url || ""} />
                  </div>
                  <div>
                    <label className="label" htmlFor="sowUrl">SOW document URL (https)</label>
                    <input className="input" id="sowUrl" name="sowUrl" type="url" maxLength={1000}
                      placeholder="https://…" defaultValue={project.sow_url || ""} />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="agreedScope">Agreed scope</label>
                  <textarea className="input" id="agreedScope" name="agreedScope" rows={6} maxLength={8000}
                    placeholder="What exactly is included (and excluded) as agreed with the client…"
                    defaultValue={project.agreed_scope || ""} />
                </div>
                <div>
                  <label className="label" htmlFor="deliverables">Deliverables</label>
                  <textarea className="input" id="deliverables" name="deliverables" rows={5} maxLength={8000}
                    placeholder={"One deliverable per line, e.g.\n- Web app (Next.js)\n- Admin CRM\n- Deployment + handover"}
                    defaultValue={project.deliverables || ""} />
                </div>
                <div>
                  <label className="label" htmlFor="paymentTerms">Payment terms</label>
                  <textarea className="input" id="paymentTerms" name="paymentTerms" rows={4} maxLength={4000}
                    placeholder="e.g. 30% advance, 40% on MVP, 30% on go-live. Invoices due in 7 days."
                    defaultValue={project.payment_terms || ""} />
                </div>
                <button type="submit" className="btn-primary !px-7 !py-3">Save contract &amp; SOW</button>
              </form>
            </div>
          )}

          {tab === "notes" && (
            <div className="glass mt-6 max-w-3xl rounded-3xl p-7 sm:p-9">
              <h3 className="text-lg font-extrabold text-white">Notes &amp; activities</h3>
              <ActivityForm returnTo={`${back}?tab=notes`} projectId={project.id}
                clientId={project.client_id ?? undefined} />
              <ActivityList activities={activities} returnTo={`${back}?tab=notes`} />
            </div>
          )}
        </>
      )}
    </section>
  );
}
