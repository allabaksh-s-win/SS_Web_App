import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured, formatDate } from "@/lib/leads";
import {
  INVOICE_STATUSES, formatMoney, invoiceTotals, isOverdueDate, listClientOptions,
  listInvoices, listProjectOptions, money,
  type Invoice, type InvoiceTotals,
} from "@/lib/crm";
import {
  createInvoiceAction, deleteInvoiceAction, markInvoicePaidAction, updateInvoiceAction,
} from "../crm-actions";
import {
  AdminHeader, DbNotice, Pagination, SavedErrorNotices, StatusBadge, statusLabel,
} from "../components";

export const metadata: Metadata = { title: "Admin — Invoices", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;

type ClientOption = { id: number; name: string; company: string | null };
type ProjectOption = { id: number; name: string; client_id: number | null };

function InvoiceFields({ invoice, prefix, clients, projects }: {
  invoice?: Invoice; prefix: string; clients: ClientOption[]; projects: ProjectOption[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor={`${prefix}-title`}>Invoice title *</label>
        <input className="input" id={`${prefix}-title`} name="title" required maxLength={200}
          placeholder="e.g. Annual support, milestone payment"
          defaultValue={invoice?.title || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-number`}>Invoice number</label>
        <input className="input" id={`${prefix}-number`} name="invoiceNumber" maxLength={80}
          placeholder="e.g. SS-2027-001" defaultValue={invoice?.invoice_number || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-status`}>Status</label>
        <select className="input" id={`${prefix}-status`} name="status" defaultValue={invoice?.status || "draft"}>
          {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-client`}>Client</label>
        <select className="input" id={`${prefix}-client`} name="clientId"
          defaultValue={invoice?.client_id ?? ""}>
          <option value="">No client</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.company || c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-project`}>Project</label>
        <select className="input" id={`${prefix}-project`} name="projectId"
          defaultValue={invoice?.project_id ?? ""}>
          <option value="">No project</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-amount`}>Amount *</label>
        <input className="input" id={`${prefix}-amount`} name="amount" type="number" min="0"
          step="0.01" required defaultValue={invoice?.amount ?? ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-currency`}>Currency</label>
        <input className="input" id={`${prefix}-currency`} name="currency" maxLength={3}
          defaultValue={invoice?.currency || "AED"} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-issued`}>Issued / sent date</label>
        <input className="input" id={`${prefix}-issued`} name="issuedDate" type="date"
          defaultValue={invoice?.issued_date || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-due`}>Due date</label>
        <input className="input" id={`${prefix}-due`} name="dueDate" type="date"
          defaultValue={invoice?.due_date || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-paid`}>Paid date</label>
        <input className="input" id={`${prefix}-paid`} name="paidDate" type="date"
          defaultValue={invoice?.paid_date || ""} />
      </div>
      <div>
        <label className="label" htmlFor={`${prefix}-file`}>
          Invoice file (PDF / PNG / JPG, max 3 MB)
        </label>
        <input className="input" id={`${prefix}-file`} name="file" type="file"
          accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" />
        {invoice?.has_file && (
          <p className="mt-1.5 text-xs text-mist">
            Current file: {invoice.file_name || "uploaded"} — choose a new file to replace it.
          </p>
        )}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor={`${prefix}-notes`}>Notes</label>
        <textarea className="input" id={`${prefix}-notes`} name="notes" rows={2} maxLength={4000}
          defaultValue={invoice?.notes || ""} />
      </div>
    </div>
  );
}

export default async function InvoicesPage({ searchParams }: {
  searchParams: Promise<{ q?: string; status?: string; page?: string; project?: string; saved?: string; error?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const params = await searchParams;
  const q = (params.q || "").trim().slice(0, 120);
  const status = (INVOICE_STATUSES as readonly string[]).includes(params.status || "") ? params.status! : "";
  const projectRaw = Number(params.project);
  const projectId = Number.isInteger(projectRaw) && projectRaw > 0 ? projectRaw : null;
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1));

  let invoices: Invoice[] = [];
  let total = 0;
  let totals: InvoiceTotals[] = [];
  let clients: ClientOption[] = [];
  let projects: ProjectOption[] = [];
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      [{ invoices, total }, totals, clients, projects] = await Promise.all([
        listInvoices({ q, status, projectId, page, pageSize: PAGE_SIZE }),
        invoiceTotals(), listClientOptions(), listProjectOptions(),
      ]);
    } catch { dbError = true; }
  }
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const baseQs = { ...(q && { q }), ...(status && { status }), ...(projectId && { project: String(projectId) }) };
  const exportQs = new URLSearchParams(baseQs).toString();
  const totalsCards: Array<[string, (t: InvoiceTotals) => number, boolean]> = [
    ["Sent (incl. paid)", (t) => t.sent, false],
    ["Outstanding", (t) => t.outstanding, false],
    ["Paid", (t) => t.paid, false],
    ["Overdue", (t) => t.overdue, true],
  ];

  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader active="invoices" title="Invoices" accent="sent & paid"
        subtitle="Upload invoice PDFs/images, track sent, outstanding, overdue and paid amounts per client and project." />
      <SavedErrorNotices saved={params.saved} error={params.error} />
      {dbError ? <DbNotice /> : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {totalsCards.map(([label, pick, warn]) => (
              <div key={label} className={`glass rounded-3xl px-6 py-5 ${
                warn && totals.some((t) => pick(t) > 0) ? "!border-rose-400/60" : ""}`}>
                <div className="text-xl font-black leading-snug text-white">
                  {totals.length
                    ? totals.map((t) => formatMoney(pick(t), t.currency)).join(" · ")
                    : formatMoney(0, "AED")}
                </div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-mist">{label}</div>
              </div>
            ))}
          </div>

          <form method="get" className="mt-7 flex flex-wrap items-end gap-3">
            <div className="min-w-56 flex-1">
              <label className="label" htmlFor="q">Search</label>
              <input className="input" id="q" name="q" defaultValue={q}
                placeholder="Title, invoice number, client, project…" />
            </div>
            <div>
              <label className="label" htmlFor="status">Status</label>
              <select className="input" id="status" name="status" defaultValue={status}>
                <option value="">All statuses</option>
                {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
              </select>
            </div>
            {projectId && <input type="hidden" name="project" value={projectId} />}
            <button type="submit" className="btn-blue !px-6 !py-3">Filter</button>
            {(q || status || projectId) && <Link href="/admin/invoices" className="btn-ghost !px-5 !py-3">Clear</Link>}
            <a href={`/admin/invoices/export${exportQs ? `?${exportQs}` : ""}`} className="btn-ghost !px-5 !py-3">
              Export CSV
            </a>
          </form>
          {projectId && (
            <p className="mt-3 text-sm text-mist">
              Showing invoices for project #{projectId}.{" "}
              <Link href="/admin/invoices" className="font-bold text-brand-cyan hover:text-white">Show all</Link>
            </p>
          )}

          <div className="glass mt-6 overflow-x-auto rounded-3xl">
            <table className="w-full min-w-[720px] text-left">
              <thead><tr className="text-[11px] font-bold uppercase tracking-wider text-mist">
                <th className="px-4 py-3.5">Invoice</th>
                <th className="hidden px-4 py-3.5 md:table-cell">Client / project</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="hidden px-4 py-3.5 sm:table-cell">Issued · due</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">File / actions</th>
              </tr></thead>
              <tbody>
                {invoices.map((inv) => {
                  const overdue = inv.status === "overdue"
                    || (inv.status === "sent" && isOverdueDate(inv.due_date));
                  return (
                    <tr key={inv.id} className="border-t border-white/10 align-top transition hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-white">{inv.title}</div>
                        <div className="text-xs text-mist">
                          {inv.invoice_number || `#${inv.id}`}
                          {inv.notes ? ` · ${inv.notes.slice(0, 80)}` : ""}
                        </div>
                      </td>
                      <td className="hidden px-4 py-3.5 text-sm text-mist md:table-cell">
                        {inv.client_id
                          ? <Link className="text-brand-cyan hover:text-white" href={`/admin/clients/${inv.client_id}`}>
                              {inv.client_company || inv.client_name}</Link>
                          : "—"}
                        {inv.project_id && (
                          <div>
                            <Link className="text-brand-cyan hover:text-white" href={`/admin/projects/${inv.project_id}`}>
                              {inv.project_name}
                            </Link>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-sm font-semibold text-white">
                        {formatMoney(money(inv.amount), inv.currency)}
                      </td>
                      <td className={`hidden px-4 py-3.5 text-sm sm:table-cell ${overdue ? "font-bold text-rose-300" : "text-mist"}`}>
                        {inv.issued_date ? formatDate(inv.issued_date) : "—"}
                        {inv.due_date && <div>due {formatDate(inv.due_date)}{overdue ? " · overdue" : ""}</div>}
                        {inv.paid_date && <div className="text-emerald-300">paid {formatDate(inv.paid_date)}</div>}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={overdue && inv.status !== "paid" ? "overdue" : inv.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-2">
                          {inv.has_file && (
                            <a href={`/admin/invoices/${inv.id}/file`} target="_blank" rel="noreferrer"
                              className="text-xs font-bold text-brand-cyan hover:text-white">
                              View / download file
                            </a>
                          )}
                          {inv.status !== "paid" && inv.status !== "cancelled" && (
                            <form action={markInvoicePaidAction}>
                              <input type="hidden" name="invoiceId" value={inv.id} />
                              <button type="submit" className="text-xs font-bold text-emerald-300 hover:text-white">
                                Mark paid
                              </button>
                            </form>
                          )}
                          <details>
                            <summary className="cursor-pointer text-xs font-bold text-brand-cyan hover:text-white">Edit</summary>
                            <form action={updateInvoiceAction} className="mt-4 w-[min(36rem,82vw)] space-y-4">
                              <input type="hidden" name="invoiceId" value={inv.id} />
                              <InvoiceFields invoice={inv} prefix={`inv-${inv.id}`} clients={clients} projects={projects} />
                              <button type="submit" className="btn-blue !px-6 !py-2.5">Save invoice</button>
                            </form>
                            <form action={deleteInvoiceAction} className="mt-4 flex items-center gap-3">
                              <input type="hidden" name="invoiceId" value={inv.id} />
                              <label className="flex items-center gap-2 text-xs text-mist">
                                <input type="checkbox" name="confirm" value="yes" /> Confirm delete
                              </label>
                              <button type="submit" className="text-xs font-bold text-rose-300 hover:text-white">
                                Delete invoice
                              </button>
                            </form>
                          </details>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {invoices.length === 0 && (
                  <tr className="border-t border-white/10">
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-mist">
                      {q || status || projectId
                        ? "No invoices match this filter."
                        : "No invoices yet. Add your first sent or paid invoice below."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} total={total} label="invoice"
            hrefFor={(p) => `/admin/invoices?${new URLSearchParams({ ...baseQs, page: String(p) })}`} />

          <div className="glass mt-8 rounded-3xl p-7 sm:p-9">
            <h2 className="text-lg font-extrabold text-white">+ Add invoice</h2>
            <p className="mt-1 text-sm text-mist">
              Record an invoice you have sent (or already been paid for) and upload the
              PDF/image here. Files are stored privately in the CRM database — only the
              signed-in admin can view them.
            </p>
            <form action={createInvoiceAction} className="mt-6 max-w-3xl space-y-4">
              <InvoiceFields prefix="inv-new" clients={clients} projects={projects} />
              <button type="submit" className="btn-primary !px-7 !py-3">Add invoice</button>
            </form>
          </div>
        </>
      )}
    </section>
  );
}
