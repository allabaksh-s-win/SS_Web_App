import { neon } from "@neondatabase/serverless";
import { getLead, type Lead } from "./leads";

/** Server-only CRM queries (clients/contacts/projects/activities). Parameterized SQL only. */

export const CLIENT_STATUSES = ["active", "inactive"] as const;
export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export const PROJECT_STATUSES = [
  "discovery", "proposal", "in_progress", "review", "delivered", "support", "cancelled",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const ACTIVITY_TYPES = ["note", "call", "email", "whatsapp", "meeting", "proposal", "follow_up"] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export type Client = {
  id: number; name: string; company: string | null; email: string | null;
  whatsapp: string | null; country: string | null; status: ClientStatus;
  notes: string | null; created_at: string; updated_at: string;
  project_count?: number; contact_count?: number;
};
export type Contact = {
  id: number; client_id: number; name: string; role: string | null;
  email: string | null; whatsapp: string | null; created_at: string; updated_at: string;
};
export type Project = {
  id: number; client_id: number | null; lead_id: number | null; name: string;
  service: string | null; status: ProjectStatus; budget: string | null;
  start_date: string | null; target_date: string | null; notes: string | null;
  created_at: string; updated_at: string;
  client_name?: string | null; client_company?: string | null; lead_name?: string | null;
};
export type Activity = {
  id: number; lead_id: number | null; client_id: number | null; project_id: number | null;
  type: string; summary: string; due_date: string | null; done: boolean;
  created_at: string; lead_name?: string | null; client_name?: string | null;
  client_company?: string | null; project_name?: string | null;
};

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL not configured");
  return neon(url);
}
const like = (q: string) => `%${q.replace(/[%_\\]/g, "\\$&")}%`;

/* ---------------- Clients ---------------- */
const CLIENT_COLS = "id, name, company, email, whatsapp, country, status, notes, created_at, updated_at";

function clientFilters(q: string, status: string) {
  const clauses: string[] = []; const params: unknown[] = [];
  if ((CLIENT_STATUSES as readonly string[]).includes(status)) { params.push(status); clauses.push(`c.status = $${params.length}`); }
  if (q) { params.push(like(q)); const p = `$${params.length}`;
    clauses.push(`(c.name ILIKE ${p} OR c.company ILIKE ${p} OR c.email ILIKE ${p} OR c.country ILIKE ${p} OR c.notes ILIKE ${p})`); }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}

export async function listClients(opts: { q: string; status: string; page: number; pageSize: number }) {
  const { where, params } = clientFilters(opts.q, opts.status); const db = sql();
  const count = (await db.query(`SELECT count(*)::int AS n FROM clients c ${where}`, params)) as Array<{ n: number }>;
  const clients = (await db.query(
    `SELECT c.id, c.name, c.company, c.email, c.whatsapp, c.country, c.status, c.notes, c.created_at, c.updated_at,
       (SELECT count(*)::int FROM projects p WHERE p.client_id = c.id) AS project_count,
       (SELECT count(*)::int FROM contacts ct WHERE ct.client_id = c.id) AS contact_count
     FROM clients c ${where} ORDER BY c.updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, opts.pageSize, (opts.page - 1) * opts.pageSize])) as Client[];
  return { clients, total: count[0]?.n ?? 0 };
}
export async function clientStats() {
  const rows = (await sql().query("SELECT status, count(*)::int AS n FROM clients GROUP BY status")) as Array<{ status: string; n: number }>;
  const byStatus: Record<string, number> = {}; let total = 0;
  for (const r of rows) { byStatus[r.status] = r.n; total += r.n; }
  return { total, byStatus };
}
export async function getClient(id: number): Promise<Client | null> {
  const rows = (await sql().query(`SELECT ${CLIENT_COLS} FROM clients WHERE id = $1`, [id])) as Client[];
  return rows[0] ?? null;
}
export type ClientInput = { name: string; company: string | null; email: string | null; whatsapp: string | null; country: string | null; status: ClientStatus; notes: string | null };
export async function createClient(f: ClientInput): Promise<number> {
  const rows = (await sql().query(
    "INSERT INTO clients (name, company, email, whatsapp, country, status, notes) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id",
    [f.name, f.company, f.email, f.whatsapp, f.country, f.status, f.notes])) as Array<{ id: number }>;
  return rows[0].id;
}
export async function updateClient(id: number, f: ClientInput): Promise<boolean> {
  const rows = (await sql().query(
    "UPDATE clients SET name=$1, company=$2, email=$3, whatsapp=$4, country=$5, status=$6, notes=$7, updated_at=now() WHERE id=$8 RETURNING id",
    [f.name, f.company, f.email, f.whatsapp, f.country, f.status, f.notes, id])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function exportClients(q: string, status: string): Promise<Client[]> {
  const { where, params } = clientFilters(q, status);
  return (await sql().query(
    `SELECT c.id, c.name, c.company, c.email, c.whatsapp, c.country, c.status, c.notes, c.created_at, c.updated_at FROM clients c ${where} ORDER BY c.created_at DESC LIMIT 5000`,
    params)) as Client[];
}
export async function listClientOptions(): Promise<Array<{ id: number; name: string; company: string | null }>> {
  return (await sql().query("SELECT id, name, company FROM clients ORDER BY company NULLS LAST, name LIMIT 500")) as Array<{ id: number; name: string; company: string | null }>;
}

/* ---------------- Contacts ---------------- */
export async function listContacts(clientId: number): Promise<Contact[]> {
  return (await sql().query(
    "SELECT id, client_id, name, role, email, whatsapp, created_at, updated_at FROM contacts WHERE client_id = $1 ORDER BY name",
    [clientId])) as Contact[];
}
export type ContactInput = { name: string; role: string | null; email: string | null; whatsapp: string | null };
export async function createContact(clientId: number, f: ContactInput): Promise<number> {
  const rows = (await sql().query(
    "INSERT INTO contacts (client_id, name, role, email, whatsapp) VALUES ($1,$2,$3,$4,$5) RETURNING id",
    [clientId, f.name, f.role, f.email, f.whatsapp])) as Array<{ id: number }>;
  await sql().query("UPDATE clients SET updated_at = now() WHERE id = $1", [clientId]);
  return rows[0].id;
}
export async function updateContact(id: number, clientId: number, f: ContactInput): Promise<boolean> {
  const rows = (await sql().query(
    "UPDATE contacts SET name=$1, role=$2, email=$3, whatsapp=$4, updated_at=now() WHERE id=$5 AND client_id=$6 RETURNING id",
    [f.name, f.role, f.email, f.whatsapp, id, clientId])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function deleteContact(id: number, clientId: number): Promise<boolean> {
  const rows = (await sql().query(
    "DELETE FROM contacts WHERE id=$1 AND client_id=$2 RETURNING id", [id, clientId])) as Array<{ id: number }>;
  return rows.length > 0;
}

/* ---------------- Projects ---------------- */
const PROJECT_SELECT = `p.id, p.client_id, p.lead_id, p.name, p.service, p.status, p.budget,
  p.start_date::text AS start_date, p.target_date::text AS target_date, p.notes, p.created_at, p.updated_at,
  c.name AS client_name, c.company AS client_company, l.name AS lead_name`;
const PROJECT_FROM = "FROM projects p LEFT JOIN clients c ON c.id = p.client_id LEFT JOIN leads l ON l.id = p.lead_id";

function projectFilters(q: string, status: string, clientId: number | null) {
  const clauses: string[] = []; const params: unknown[] = [];
  if ((PROJECT_STATUSES as readonly string[]).includes(status)) { params.push(status); clauses.push(`p.status = $${params.length}`); }
  if (clientId) { params.push(clientId); clauses.push(`p.client_id = $${params.length}`); }
  if (q) { params.push(like(q)); const p = `$${params.length}`;
    clauses.push(`(p.name ILIKE ${p} OR p.service ILIKE ${p} OR p.notes ILIKE ${p} OR c.name ILIKE ${p} OR c.company ILIKE ${p})`); }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}
export async function listProjects(opts: { q: string; status: string; clientId: number | null; page: number; pageSize: number }) {
  const { where, params } = projectFilters(opts.q, opts.status, opts.clientId); const db = sql();
  const count = (await db.query(`SELECT count(*)::int AS n ${PROJECT_FROM} ${where}`, params)) as Array<{ n: number }>;
  const projects = (await db.query(
    `SELECT ${PROJECT_SELECT} ${PROJECT_FROM} ${where} ORDER BY p.updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, opts.pageSize, (opts.page - 1) * opts.pageSize])) as Project[];
  return { projects, total: count[0]?.n ?? 0 };
}
export async function projectStats() {
  const rows = (await sql().query("SELECT status, count(*)::int AS n FROM projects GROUP BY status")) as Array<{ status: string; n: number }>;
  const byStatus: Record<string, number> = {}; let total = 0;
  for (const r of rows) { byStatus[r.status] = r.n; total += r.n; }
  const active = total - (byStatus.delivered ?? 0) - (byStatus.cancelled ?? 0);
  return { total, byStatus, active };
}
export async function getProject(id: number): Promise<Project | null> {
  const rows = (await sql().query(`SELECT ${PROJECT_SELECT} ${PROJECT_FROM} WHERE p.id = $1`, [id])) as Project[];
  return rows[0] ?? null;
}
export async function listClientProjects(clientId: number): Promise<Project[]> {
  return (await sql().query(
    `SELECT ${PROJECT_SELECT} ${PROJECT_FROM} WHERE p.client_id = $1 ORDER BY p.updated_at DESC`, [clientId])) as Project[];
}
export type ProjectInput = { clientId: number | null; leadId: number | null; name: string; service: string | null; status: ProjectStatus; budget: string | null; startDate: string | null; targetDate: string | null; notes: string | null };
export async function createProject(f: ProjectInput): Promise<number> {
  const rows = (await sql().query(
    `INSERT INTO projects (client_id, lead_id, name, service, status, budget, start_date, target_date, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [f.clientId, f.leadId, f.name, f.service, f.status, f.budget, f.startDate, f.targetDate, f.notes])) as Array<{ id: number }>;
  return rows[0].id;
}
export async function updateProject(id: number, f: Omit<ProjectInput, "leadId">): Promise<boolean> {
  const rows = (await sql().query(
    `UPDATE projects SET client_id=$1, name=$2, service=$3, status=$4, budget=$5, start_date=$6, target_date=$7, notes=$8, updated_at=now()
     WHERE id=$9 RETURNING id`,
    [f.clientId, f.name, f.service, f.status, f.budget, f.startDate, f.targetDate, f.notes, id])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function exportProjects(q: string, status: string, clientId: number | null): Promise<Project[]> {
  const { where, params } = projectFilters(q, status, clientId);
  return (await sql().query(
    `SELECT ${PROJECT_SELECT} ${PROJECT_FROM} ${where} ORDER BY p.created_at DESC LIMIT 5000`, params)) as Project[];
}

/* ---------------- Activities / follow-ups ---------------- */
const ACTIVITY_SELECT = `a.id, a.lead_id, a.client_id, a.project_id, a.type, a.summary,
  a.due_date::text AS due_date, a.done, a.created_at,
  l.name AS lead_name, c.name AS client_name, c.company AS client_company, p.name AS project_name`;
const ACTIVITY_FROM = `FROM activities a LEFT JOIN leads l ON l.id=a.lead_id
  LEFT JOIN clients c ON c.id=a.client_id LEFT JOIN projects p ON p.id=a.project_id`;

export async function listActivities(where: { leadId?: number; clientId?: number; projectId?: number }): Promise<Activity[]> {
  const col = where.leadId ? "a.lead_id" : where.clientId ? "a.client_id" : "a.project_id";
  const id = where.leadId ?? where.clientId ?? where.projectId;
  return (await sql().query(
    `SELECT ${ACTIVITY_SELECT} ${ACTIVITY_FROM} WHERE ${col} = $1 ORDER BY a.created_at DESC LIMIT 100`, [id])) as Activity[];
}
export async function addActivity(f: {
  leadId?: number | null; clientId?: number | null; projectId?: number | null;
  type: ActivityType; summary: string; dueDate?: string | null;
}): Promise<number> {
  const rows = (await sql().query(
    "INSERT INTO activities (lead_id, client_id, project_id, type, summary, due_date, done) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id",
    [f.leadId ?? null, f.clientId ?? null, f.projectId ?? null, f.type, f.summary, f.dueDate ?? null, f.type === "note" && !f.dueDate])) as Array<{ id: number }>;
  const db = sql();
  if (f.leadId) await db.query("UPDATE leads SET updated_at=now() WHERE id=$1", [f.leadId]);
  if (f.clientId) await db.query("UPDATE clients SET updated_at=now() WHERE id=$1", [f.clientId]);
  if (f.projectId) await db.query("UPDATE projects SET updated_at=now() WHERE id=$1", [f.projectId]);
  return rows[0].id;
}
export async function markActivityDone(id: number): Promise<boolean> {
  const rows = (await sql().query(
    "UPDATE activities SET done=true, updated_at=now() WHERE id=$1 RETURNING id", [id])) as Array<{ id: number }>;
  return rows.length > 0;
}
/** Leads with follow-up due today/overdue or within 7 days, soonest first. */
export async function dueLeadFollowUps(): Promise<Lead[]> {
  return (await sql().query(
    `SELECT id, name, company, email, whatsapp, country, service, budget, timeline, message, source, status, owner,
       next_follow_up::text AS next_follow_up, created_at, updated_at
     FROM leads WHERE next_follow_up IS NOT NULL AND next_follow_up <= CURRENT_DATE + 7
       AND status NOT IN ('won','lost')
     ORDER BY next_follow_up ASC LIMIT 100`)) as Lead[];
}
export async function dueActivities(): Promise<Activity[]> {
  return (await sql().query(
    `SELECT ${ACTIVITY_SELECT} ${ACTIVITY_FROM}
     WHERE a.done = false AND a.due_date IS NOT NULL AND a.due_date <= CURRENT_DATE + 7
     ORDER BY a.due_date ASC LIMIT 100`)) as Activity[];
}
export async function followUpCounts(): Promise<{ leadsDue: number; activitiesDue: number }> {
  const rows = (await sql().query(
    `SELECT
       (SELECT count(*)::int FROM leads WHERE next_follow_up <= CURRENT_DATE AND status NOT IN ('won','lost')) AS leads_due,
       (SELECT count(*)::int FROM activities WHERE done=false AND due_date <= CURRENT_DATE) AS activities_due`)) as Array<{ leads_due: number; activities_due: number }>;
  return { leadsDue: rows[0]?.leads_due ?? 0, activitiesDue: rows[0]?.activities_due ?? 0 };
}

/* ---------------- Convert lead -> client ---------------- */
export const CONVERT_MARKER = "Converted to client #";
export async function findConvertedClient(leadId: number): Promise<{ clientId: number; projectId: number | null } | null> {
  const db = sql();
  const viaProject = (await db.query(
    "SELECT id, client_id FROM projects WHERE lead_id=$1 AND client_id IS NOT NULL ORDER BY id LIMIT 1", [leadId])) as Array<{ id: number; client_id: number }>;
  if (viaProject[0]) return { clientId: viaProject[0].client_id, projectId: viaProject[0].id };
  const marker = (await db.query(
    "SELECT summary FROM activities WHERE lead_id=$1 AND summary LIKE $2 ORDER BY id LIMIT 1",
    [leadId, `${CONVERT_MARKER}%`])) as Array<{ summary: string }>;
  const m = marker[0]?.summary.match(/Converted to client #(\d+)/);
  if (m) {
    const client = await getClient(Number(m[1]));
    if (client) return { clientId: client.id, projectId: null };
  }
  return null;
}

export async function convertLeadToClient(
  leadId: number,
  opts: { createProject: boolean; projectName: string | null },
): Promise<{ clientId: number; projectId: number | null; already: boolean }> {
  const existing = await findConvertedClient(leadId);
  if (existing) return { ...existing, already: true };
  const lead = await getLead(leadId);
  if (!lead) throw new Error("Lead not found");

  // Reuse an existing client with same email (then same company) to avoid duplicates.
  const db = sql();
  let clientId: number | null = null;
  const byEmail = (await db.query(
    "SELECT id FROM clients WHERE lower(email) = lower($1) ORDER BY id LIMIT 1", [lead.email])) as Array<{ id: number }>;
  if (byEmail[0]) clientId = byEmail[0].id;
  else if (lead.company) {
    const byCompany = (await db.query(
      "SELECT id FROM clients WHERE lower(company) = lower($1) ORDER BY id LIMIT 1", [lead.company])) as Array<{ id: number }>;
    if (byCompany[0]) clientId = byCompany[0].id;
  }
  if (!clientId) {
    clientId = await createClient({
      name: lead.name, company: lead.company, email: lead.email, whatsapp: lead.whatsapp,
      country: lead.country, status: "active",
      notes: [lead.message, lead.timeline ? `Timeline: ${lead.timeline}` : null, `Source lead #${lead.id} (${lead.source})`]
        .filter(Boolean).join("\n\n").slice(0, 4000) || null,
    });
  }
  // Marker first so a later failure cannot cause a duplicate conversion.
  await addActivity({ leadId, clientId, type: "note", summary: `${CONVERT_MARKER}${clientId} from lead #${leadId}.` });

  let projectId: number | null = null;
  if (opts.createProject) {
    projectId = await createProject({
      clientId, leadId,
      name: opts.projectName || `${lead.company || lead.name} — ${lead.service || "New project"}`,
      service: lead.service, status: "discovery", budget: lead.budget,
      startDate: null, targetDate: null,
      notes: [lead.message, lead.timeline ? `Timeline: ${lead.timeline}` : null].filter(Boolean).join("\n\n").slice(0, 4000) || null,
    });
    await addActivity({ clientId, projectId, type: "note", summary: `Project created from lead #${leadId} conversion.` });
  }
  await db.query("UPDATE leads SET status='won', next_follow_up=NULL, updated_at=now() WHERE id=$1", [leadId]);
  return { clientId, projectId, already: false };
}

/* ---------------- CSV ---------------- */
export function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
export function csvResponse(filename: string, header: string[], rows: unknown[][]): Response {
  const lines = [header.join(","), ...rows.map((r) => r.map(csvCell).join(","))];
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
