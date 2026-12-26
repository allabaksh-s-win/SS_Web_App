"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin-auth";
import {
  ACTIVITY_TYPES, CLIENT_STATUSES, PROJECT_STATUSES, addActivity, convertLeadToClient,
  createClient, createContact, createProject, deleteContact, getClient, markActivityDone,
  updateClient, updateContact, updateProject,
  type ActivityType, type ClientStatus, type ProjectStatus,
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
  return {
    clientId, name: name!, service: text(formData, "service", 160),
    status: status as ProjectStatus, budget: text(formData, "budget", 120),
    startDate, targetDate, notes: text(formData, "notes", 4000),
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
const RETURN_PATHS = [/^\/admin$/, /^\/admin\/follow-ups$/, /^\/admin\/leads\/\d+$/, /^\/admin\/clients\/\d+$/, /^\/admin\/projects\/\d+$/];
function safeReturn(formData: FormData): string {
  const raw = String(formData.get("returnTo") || "/admin");
  return RETURN_PATHS.some((re) => re.test(raw)) ? raw : "/admin";
}

export async function addActivityAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const back = safeReturn(formData);
  const summary = text(formData, "summary", 2000);
  if (!summary) redirect(`${back}?error=note`);
  const typeRaw = String(formData.get("type") || "note");
  const type: ActivityType = (ACTIVITY_TYPES as readonly string[]).includes(typeRaw) ? (typeRaw as ActivityType) : "note";
  const dueDate = text(formData, "dueDate", 10);
  if (!validDate(dueDate)) redirect(`${back}?error=date`);
  const leadId = idOf(formData, "leadId");
  const clientId = idOf(formData, "clientId");
  const projectId = idOf(formData, "projectId");
  if (!leadId && !clientId && !projectId) redirect(`${back}?error=db`);
  try {
    await addActivity({ leadId, clientId, projectId, type, summary: summary!, dueDate });
  } catch { redirect(`${back}?error=db`); }
  refresh([back, "/admin/follow-ups"]);
  redirect(`${back}?saved=note`);
}

export async function markActivityDoneAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const back = safeReturn(formData);
  const id = idOf(formData, "activityId");
  if (!id) redirect(back);
  try { await markActivityDone(id); } catch { redirect(`${back}?error=db`); }
  refresh([back, "/admin", "/admin/follow-ups"]);
  redirect(`${back}?saved=done`);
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
