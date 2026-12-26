"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import {
  ACTIVITY_TYPES, CLIENT_STATUSES, DOC_STATUSES, INVOICE_STATUSES, MILESTONE_STATUSES,
  PAYMENT_STATUSES, PROJECT_STATUSES, addActivity, convertLeadToClient,
  createClient, createContact, createInvoice, createMilestone, createPayment, createProject,
  deleteContact, deleteInvoice, deleteMilestone, deletePayment, getClient, getProject,
  importInitialProjects, markActivityDone, markInvoicePaid, markMilestoneDone, markPaymentPaid,
  updateClient, updateContact, updateInvoice, updateMilestone, updatePayment, updateProject,
  updateProjectContract,
  type ActivityType, type ClientStatus, type DocStatus, type InvoiceStatus,
  type MilestoneStatus, type PaymentStatus, type ProjectStatus,
} from "@/lib/crm";

async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
}
function idOf(formData: FormData, field: string): number | null {
  const id = Number(formData.get(field));
  return Number.isInteger(id) && id > 0 ? id : null;
}
function text(formData: FormData, field: string, max = 200): string | null {
  return String(formData.get(field) || "").trim().slice(0, max) || null;
}
function validDate(value: string | null): boolean {
  return value === null || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)));
}
function validEmail(value: string | null): boolean {
  return value === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function amountOf(formData: FormData, field: string): number | null | undefined {
  const raw = String(formData.get(field) || "").trim().replace(/,/g, "");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 999999999999 ? Math.round(n * 100) / 100 : undefined;
}
function currencyOf(formData: FormData): string | null {
  const raw = String(formData.get("currency") || "USD").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(raw) ? raw : null;
}
function httpsUrl(formData: FormData, field: string): string | null | undefined {
  const raw = text(formData, field, 1000);
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" ? u.toString() : undefined;
  } catch { return undefined; }
}
function refresh(paths: string[]): void {
  for (const p of paths) revalidatePath(p);
}

/* ---------------- Clients ---------------- */
function clientInput(formData: FormData, back: string) {
  const name = text(formData, "name", 160);
  if (!name) redirect(`${back}?error=name`);
  const email = text(formData, "email", 200);
  if (!validEmail(email)) redirect(`${back}?error=email`);
  const status = String(formData.get("status") || "active");
  if (!(CLIENT_STATUSES as readonly string[]).includes(status)) redirect(`${back}?error=status`);
  return {
    name: name!, company: text(formData, "company", 200), email,
    whatsapp: text(formData, "whatsapp", 40), country: text(formData, "country", 100),
    status: status as ClientStatus, notes: text(formData, "notes", 4000),
  };
}

export async function createClientAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const input = clientInput(formData, "/admin/clients");
  let id: number;
  try { id = await createClient(input); } catch { redirect("/admin/clients?error=db"); }
  refresh(["/admin", "/admin/clients"]);
  redirect(`/admin/clients/${id!}?saved=created`);
}

export async function updateClientAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idOf(formData, "clientId");
  if (!id) redirect("/admin/clients");
  const input = clientInput(formData, `/admin/clients/${id}`);
  try {
    if (!(await updateClient(id, input))) redirect("/admin/clients?error=db");
  } catch { redirect(`/admin/clients/${id}?error=db`); }
  refresh(["/admin/clients", `/admin/clients/${id}`]);
  redirect(`/admin/clients/${id}?saved=1`);
}

/* ---------------- Contacts ---------------- */
function contactInput(formData: FormData, back: string) {
  const name = text(formData, "name", 160);
  if (!name) redirect(`${back}?error=name`);
  const email = text(formData, "email", 200);
  if (!validEmail(email)) redirect(`${back}?error=email`);
  return { name: name!, role: text(formData, "role", 120), email, whatsapp: text(formData, "whatsapp", 40) };
}

export async function createContactAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const clientId = idOf(formData, "clientId");
  if (!clientId) redirect("/admin/clients");
  const input = contactInput(formData, `/admin/clients/${clientId}`);
  try { await createContact(clientId, input); } catch { redirect(`/admin/clients/${clientId}?error=db`); }
  refresh([`/admin/clients/${clientId}`]);
  redirect(`/admin/clients/${clientId}?saved=created`);
}

export async function updateContactAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const clientId = idOf(formData, "clientId");
  const contactId = idOf(formData, "contactId");
  if (!clientId || !contactId) redirect("/admin/clients");
  const input = contactInput(formData, `/admin/clients/${clientId}`);
  try {
    if (!(await updateContact(contactId, clientId, input))) redirect(`/admin/clients/${clientId}?error=db`);
  } catch { redirect(`/admin/clients/${clientId}?error=db`); }
  refresh([`/admin/clients/${clientId}`]);
  redirect(`/admin/clients/${clientId}?saved=1`);
}

export async function deleteContactAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const clientId = idOf(formData, "clientId");
  const contactId = idOf(formData, "contactId");
  if (!clientId || !contactId) redirect("/admin/clients");
  if (formData.get("confirm") !== "yes") redirect(`/admin/clients/${clientId}?error=confirm`);
  try { await deleteContact(contactId, clientId); } catch { redirect(`/admin/clients/${clientId}?error=db`); }
  refresh([`/admin/clients/${clientId}`]);
  redirect(`/admin/clients/${clientId}?saved=deleted`);
}

/* ---------------- Projects ---------------- */
async function projectInput(formData: FormData, back: string) {
  const name = text(formData, "name", 200);
  if (!name) redirect(`${back}?error=name`);
  const status = String(formData.get("status") || "discovery");
  if (!(PROJECT_STATUSES as readonly string[]).includes(status)) redirect(`${back}?error=status`);
  const startDate = text(formData, "startDate", 10);
  const targetDate = text(formData, "targetDate", 10);
  if (!validDate(startDate) || !validDate(targetDate) || (startDate && targetDate && targetDate < startDate)) {
    redirect(`${back}?error=date`);
  }
  const clientRaw = String(formData.get("clientId") || "").trim();
  let clientId: number | null = null;
  if (clientRaw) {
    clientId = Number(clientRaw);
    if (!Number.isInteger(clientId) || clientId <= 0) redirect(`${back}?error=client`);
    try {
      if (!(await getClient(clientId))) redirect(`${back}?error=client`);
    } catch { redirect(`${back}?error=db`); }
  }
  const totalAmount = amountOf(formData, "totalAmount");
  if (totalAmount === undefined) redirect(`${back}?error=amount`);
  const currency = currencyOf(formData);
  if (!currency) redirect(`${back}?error=currency`);
  const progressRaw = String(formData.get("progressPercent") || "0").trim();
  const progressPercent = Number(progressRaw);
  if (!Number.isInteger(progressPercent) || progressPercent < 0 || progressPercent > 100) {
    redirect(`${back}?error=progress`);
  }
  return {
    clientId, name: name!, service: text(formData, "service", 160),
    status: status as ProjectStatus, budget: text(formData, "budget", 120),
    startDate, targetDate, notes: text(formData, "notes", 4000),
    totalAmount: totalAmount ?? null, currency: currency!, progressPercent,
  };
}

export async function createProjectAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const input = await projectInput(formData, "/admin/projects");
  let id: number;
  try { id = await createProject({ ...input, leadId: null }); } catch { redirect("/admin/projects?error=db"); }
  refresh(["/admin", "/admin/projects", ...(input.clientId ? [`/admin/clients/${input.clientId}`] : [])]);
  redirect(`/admin/projects/${id!}?saved=created`);
}

export async function updateProjectAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idOf(formData, "projectId");
  if (!id) redirect("/admin/projects");
  const input = await projectInput(formData, `/admin/projects/${id}`);
  try {
    if (!(await updateProject(id, input))) redirect("/admin/projects?error=db");
  } catch { redirect(`/admin/projects/${id}?error=db`); }
  refresh(["/admin/projects", `/admin/projects/${id}`, ...(input.clientId ? [`/admin/clients/${input.clientId}`] : [])]);
  redirect(`/admin/projects/${id}?saved=1`);
}

/* ---------------- Activities / notes / follow-ups ---------------- */
const RETURN_PATHS = [/^\/admin$/, /^\/admin\/follow-ups$/, /^\/admin\/leads\/\d+$/, /^\/admin\/clients\/\d+$/, /^\/admin\/projects\/\d+(\?tab=(overview|timeline|payments|contract|notes))?$/];
function safeReturn(formData: FormData): string {
  const raw = String(formData.get("returnTo") || "/admin");
  return RETURN_PATHS.some((re) => re.test(raw)) ? raw : "/admin";
}

export async function addActivityAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const back = safeReturn(formData);
  const summary = text(formData, "summary", 2000);
  if (!summary) redirect(`${back}${back.includes("?") ? "&" : "?"}error=note`);
  const typeRaw = String(formData.get("type") || "note");
  const type: ActivityType = (ACTIVITY_TYPES as readonly string[]).includes(typeRaw) ? (typeRaw as ActivityType) : "note";
  const dueDate = text(formData, "dueDate", 10);
  if (!validDate(dueDate)) redirect(`${back}${back.includes("?") ? "&" : "?"}error=date`);
  const leadId = idOf(formData, "leadId");
  const clientId = idOf(formData, "clientId");
  const projectId = idOf(formData, "projectId");
  if (!leadId && !clientId && !projectId) redirect(`${back}${back.includes("?") ? "&" : "?"}error=db`);
  try {
    await addActivity({ leadId, clientId, projectId, type, summary: summary!, dueDate });
  } catch { redirect(`${back}${back.includes("?") ? "&" : "?"}error=db`); }
  refresh([back, "/admin/follow-ups"]);
  redirect(`${back}${back.includes("?") ? "&" : "?"}saved=note`);
}

export async function markActivityDoneAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const back = safeReturn(formData);
  const id = idOf(formData, "activityId");
  if (!id) redirect(back);
  try { await markActivityDone(id); } catch { redirect(`${back}${back.includes("?") ? "&" : "?"}error=db`); }
  refresh([back, "/admin", "/admin/follow-ups"]);
  redirect(`${back}${back.includes("?") ? "&" : "?"}saved=done`);
}

/* ---------------- Convert lead ---------------- */
export async function convertLeadAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const leadId = idOf(formData, "leadId");
  if (!leadId) redirect("/admin");
  if (formData.get("confirm") !== "yes") redirect(`/admin/leads/${leadId}?error=confirm`);
  let result: { clientId: number; projectId: number | null; already: boolean };
  try {
    result = await convertLeadToClient(leadId, {
      createProject: formData.get("createProject") === "yes",
      projectName: text(formData, "projectName", 200),
    });
  } catch { redirect(`/admin/leads/${leadId}?error=db`); }
  refresh(["/admin", `/admin/leads/${leadId}`, "/admin/clients", "/admin/projects"]);
  redirect(result!.projectId
    ? `/admin/projects/${result!.projectId}?saved=converted`
    : `/admin/clients/${result!.clientId}?saved=converted`);
}

/* ---------------- Project delivery: contract/SOW, milestones, payments ---------------- */
const tabBack = (projectId: number, tab: string) => `/admin/projects/${projectId}?tab=${tab}`;
function refreshProject(projectId: number): void {
  refresh(["/admin", "/admin/projects", `/admin/projects/${projectId}`]);
}

export async function updateContractAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  if (!projectId) redirect("/admin/projects");
  const back = tabBack(projectId, "contract");
  const contractStatus = String(formData.get("contractStatus") || "not_started");
  const sowStatus = String(formData.get("sowStatus") || "not_started");
  if (!(DOC_STATUSES as readonly string[]).includes(contractStatus)
    || !(DOC_STATUSES as readonly string[]).includes(sowStatus)) redirect(`${back}&error=status`);
  const contractUrl = httpsUrl(formData, "contractUrl");
  const sowUrl = httpsUrl(formData, "sowUrl");
  if (contractUrl === undefined || sowUrl === undefined) redirect(`${back}&error=url`);
  const contractSignedDate = text(formData, "contractSignedDate", 10);
  const sowAgreedDate = text(formData, "sowAgreedDate", 10);
  if (!validDate(contractSignedDate) || !validDate(sowAgreedDate)) redirect(`${back}&error=date`);
  try {
    const ok = await updateProjectContract(projectId, {
      contractStatus: contractStatus as DocStatus, sowStatus: sowStatus as DocStatus,
      agreedScope: text(formData, "agreedScope", 8000),
      deliverables: text(formData, "deliverables", 8000),
      paymentTerms: text(formData, "paymentTerms", 4000),
      contractUrl: contractUrl ?? null, sowUrl: sowUrl ?? null,
      contractSignedDate, sowAgreedDate,
    });
    if (!ok) redirect(`${back}&error=db`);
  } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=1`);
}

function milestoneInput(formData: FormData, back: string) {
  const title = text(formData, "title", 200);
  if (!title) redirect(`${back}&error=title`);
  const status = String(formData.get("status") || "pending");
  if (!(MILESTONE_STATUSES as readonly string[]).includes(status)) redirect(`${back}&error=status`);
  const dueDate = text(formData, "dueDate", 10);
  if (!validDate(dueDate)) redirect(`${back}&error=date`);
  const sortRaw = Number(formData.get("sortOrder") || 0);
  const sortOrder = Number.isInteger(sortRaw) ? Math.max(-9999, Math.min(9999, sortRaw)) : 0;
  return { title: title!, description: text(formData, "description", 4000),
    dueDate, status: status as MilestoneStatus, sortOrder };
}

export async function createMilestoneAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  if (!projectId) redirect("/admin/projects");
  const back = tabBack(projectId, "timeline");
  const input = milestoneInput(formData, back);
  try { await createMilestone(projectId, input); } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=created`);
}
export async function updateMilestoneAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  const milestoneId = idOf(formData, "milestoneId");
  if (!projectId || !milestoneId) redirect("/admin/projects");
  const back = tabBack(projectId, "timeline");
  const input = milestoneInput(formData, back);
  try {
    if (!(await updateMilestone(milestoneId, projectId, input))) redirect(`${back}&error=db`);
  } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=1`);
}
export async function deleteMilestoneAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  const milestoneId = idOf(formData, "milestoneId");
  if (!projectId || !milestoneId) redirect("/admin/projects");
  const back = tabBack(projectId, "timeline");
  if (formData.get("confirm") !== "yes") redirect(`${back}&error=confirm`);
  try { await deleteMilestone(milestoneId, projectId); } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=deleted`);
}
export async function markMilestoneDoneAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  const milestoneId = idOf(formData, "milestoneId");
  if (!projectId || !milestoneId) redirect("/admin/projects");
  const back = tabBack(projectId, "timeline");
  try { await markMilestoneDone(milestoneId, projectId); } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=done`);
}

function paymentInput(formData: FormData, back: string) {
  const label = text(formData, "label", 200);
  if (!label) redirect(`${back}&error=title`);
  const amount = amountOf(formData, "amount");
  if (amount === undefined || amount === null) redirect(`${back}&error=amount`);
  const currency = currencyOf(formData);
  if (!currency) redirect(`${back}&error=currency`);
  const status = String(formData.get("status") || "pending");
  if (!(PAYMENT_STATUSES as readonly string[]).includes(status)) redirect(`${back}&error=status`);
  const dueDate = text(formData, "dueDate", 10);
  const paidDate = text(formData, "paidDate", 10);
  if (!validDate(dueDate) || !validDate(paidDate)) redirect(`${back}&error=date`);
  return { label: label!, amount: amount!, currency: currency!, dueDate,
    status: status as PaymentStatus, paidDate,
    invoiceRef: text(formData, "invoiceRef", 120), notes: text(formData, "notes", 4000) };
}

export async function createPaymentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  if (!projectId) redirect("/admin/projects");
  const back = tabBack(projectId, "payments");
  const input = paymentInput(formData, back);
  try { await createPayment(projectId, input); } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=created`);
}
export async function updatePaymentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  const paymentId = idOf(formData, "paymentId");
  if (!projectId || !paymentId) redirect("/admin/projects");
  const back = tabBack(projectId, "payments");
  const input = paymentInput(formData, back);
  try {
    if (!(await updatePayment(paymentId, projectId, input))) redirect(`${back}&error=db`);
  } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=1`);
}
export async function deletePaymentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  const paymentId = idOf(formData, "paymentId");
  if (!projectId || !paymentId) redirect("/admin/projects");
  const back = tabBack(projectId, "payments");
  if (formData.get("confirm") !== "yes") redirect(`${back}&error=confirm`);
  try { await deletePayment(paymentId, projectId); } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=deleted`);
}
export async function markPaymentPaidAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const projectId = idOf(formData, "projectId");
  const paymentId = idOf(formData, "paymentId");
  if (!projectId || !paymentId) redirect("/admin/projects");
  const back = tabBack(projectId, "payments");
  try { await markPaymentPaid(paymentId, projectId); } catch { redirect(`${back}&error=db`); }
  refreshProject(projectId);
  redirect(`${back}&saved=done`);
}

/* ---------------- Initial projects import ---------------- */
export async function importInitialProjectsAction(): Promise<void> {
  await requireAdmin();
  try { await importInitialProjects(); } catch { redirect("/admin?error=db"); }
  refresh(["/admin", "/admin/clients", "/admin/projects", "/admin/invoices"]);
  redirect("/admin/projects?saved=imported");
}

/* ---------------- Invoices ---------------- */
const INVOICE_FILE_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
};
const MAX_INVOICE_FILE_BYTES = 3 * 1024 * 1024; // 3 MB

async function invoiceFile(formData: FormData, back: string): Promise<{
  fileName: string | null; fileType: string | null; fileData: string | null;
} | undefined> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return undefined; // keep existing / none
  if (file.size > MAX_INVOICE_FILE_BYTES) redirect(`${back}?error=filesize`);
  const ext = INVOICE_FILE_TYPES[file.type];
  const nameExt = file.name.split(".").pop()?.toLowerCase();
  if (!ext || !(nameExt === ext || (ext === "jpg" && nameExt === "jpeg"))) {
    redirect(`${back}?error=filetype`);
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  // Basic magic-byte check so a renamed file cannot slip through.
  const magicOk =
    (ext === "pdf" && buffer.subarray(0, 4).toString("latin1") === "%PDF") ||
    (ext === "png" && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) ||
    (ext === "jpg" && buffer[0] === 0xff && buffer[1] === 0xd8);
  if (!magicOk) redirect(`${back}?error=filetype`);
  const safeName = file.name.split(/[\\/]/).pop()!.replace(/[^\w.\- ]+/g, "_").slice(0, 160);
  return { fileName: safeName, fileType: file.type, fileData: buffer.toString("base64") };
}

async function invoiceInput(formData: FormData, back: string) {
  const title = text(formData, "title", 200);
  if (!title) redirect(`${back}?error=title`);
  const amount = amountOf(formData, "amount");
  if (amount === undefined || amount === null) redirect(`${back}?error=amount`);
  const currencyRaw = String(formData.get("currency") || "AED").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currencyRaw)) redirect(`${back}?error=currency`);
  const status = String(formData.get("status") || "draft");
  if (!(INVOICE_STATUSES as readonly string[]).includes(status)) redirect(`${back}?error=status`);
  const issuedDate = text(formData, "issuedDate", 10);
  const dueDate = text(formData, "dueDate", 10);
  const paidDate = text(formData, "paidDate", 10);
  if (!validDate(issuedDate) || !validDate(dueDate) || !validDate(paidDate)) {
    redirect(`${back}?error=date`);
  }
  let clientId: number | null = null;
  const clientRaw = String(formData.get("clientId") || "").trim();
  if (clientRaw) {
    clientId = Number(clientRaw);
    if (!Number.isInteger(clientId) || clientId <= 0) redirect(`${back}?error=client`);
    try {
      if (!(await getClient(clientId))) redirect(`${back}?error=client`);
    } catch { redirect(`${back}?error=db`); }
  }
  let projectId: number | null = null;
  const projectRaw = String(formData.get("projectId") || "").trim();
  if (projectRaw) {
    projectId = Number(projectRaw);
    if (!Number.isInteger(projectId) || projectId <= 0) redirect(`${back}?error=project`);
    try {
      const project = await getProject(projectId);
      if (!project) redirect(`${back}?error=project`);
      if (!clientId && project!.client_id) clientId = project!.client_id;
    } catch { redirect(`${back}?error=db`); }
  }
  const file = await invoiceFile(formData, back);
  return {
    clientId, projectId,
    invoiceNumber: text(formData, "invoiceNumber", 80),
    title: title!, amount: amount!, currency: currencyRaw,
    status: status as InvoiceStatus, issuedDate, dueDate, paidDate,
    notes: text(formData, "notes", 4000),
    ...(file ? file : {}),
  };
}

export async function createInvoiceAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const input = await invoiceInput(formData, "/admin/invoices");
  try { await createInvoice(input); } catch { redirect("/admin/invoices?error=db"); }
  refresh(["/admin", "/admin/invoices", ...(input.projectId ? [`/admin/projects/${input.projectId}`] : [])]);
  redirect("/admin/invoices?saved=created");
}
export async function updateInvoiceAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idOf(formData, "invoiceId");
  if (!id) redirect("/admin/invoices");
  const input = await invoiceInput(formData, "/admin/invoices");
  try {
    if (!(await updateInvoice(id, input))) redirect("/admin/invoices?error=db");
  } catch { redirect("/admin/invoices?error=db"); }
  refresh(["/admin", "/admin/invoices", ...(input.projectId ? [`/admin/projects/${input.projectId}`] : [])]);
  redirect("/admin/invoices?saved=1");
}
export async function deleteInvoiceAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idOf(formData, "invoiceId");
  if (!id) redirect("/admin/invoices");
  if (formData.get("confirm") !== "yes") redirect("/admin/invoices?error=confirm");
  try { await deleteInvoice(id); } catch { redirect("/admin/invoices?error=db"); }
  refresh(["/admin", "/admin/invoices"]);
  redirect("/admin/invoices?saved=deleted");
}
export async function markInvoicePaidAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idOf(formData, "invoiceId");
  if (!id) redirect("/admin/invoices");
  try { await markInvoicePaid(id); } catch { redirect("/admin/invoices?error=db"); }
  refresh(["/admin", "/admin/invoices"]);
  redirect("/admin/invoices?saved=done");
}
