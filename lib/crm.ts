import { neon } from "@neondatabase/serverless";
import { getLead, type Lead } from "./leads";

/** Server-only CRM queries (clients/contacts/projects/activities). Parameterized SQL only. */

export const CLIENT_STATUSES = ["active", "inactive"] as const;
export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export const PROJECT_STATUSES = [
  "discovery", "proposal", "in_progress", "review", "delivered", "support", "cancelled",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const DOC_STATUSES = ["not_started", "draft", "sent", "signed"] as const;
export type DocStatus = (typeof DOC_STATUSES)[number];
export const MILESTONE_STATUSES = ["pending", "in_progress", "done", "blocked"] as const;
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];
export const PAYMENT_STATUSES = ["pending", "invoiced", "paid", "overdue", "cancelled"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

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
  contract_status: DocStatus; sow_status: DocStatus;
  agreed_scope: string | null; deliverables: string | null; payment_terms: string | null;
  contract_url: string | null; sow_url: string | null;
  contract_signed_date: string | null; sow_agreed_date: string | null;
  total_amount: string | number | null; currency: string; progress_percent: number;
  milestone_total?: number; milestone_done?: number;
  next_milestone_title?: string | null; next_milestone_due?: string | null;
  payment_outstanding?: string | number | null; payment_overdue_count?: number;
  payment_paid_total?: string | number | null;
};
export type Milestone = {
  id: number; project_id: number; title: string; description: string | null;
  due_date: string | null; status: MilestoneStatus; sort_order: number;
  completed_at: string | null; created_at: string; updated_at: string;
};
export type Payment = {
  id: number; project_id: number; label: string; amount: string | number;
  currency: string; due_date: string | null; status: PaymentStatus;
  paid_date: string | null; invoice_ref: string | null; notes: string | null;
  created_at: string; updated_at: string;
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

/* Delivery schema auto-migration: idempotent, runs once per server process.
   Mirrors db/migration-project-delivery.sql (also in db/schema.sql). */
const DELIVERY_DDL = [
  `ALTER TABLE projects ADD COLUMN IF NOT EXISTS contract_status TEXT NOT NULL DEFAULT 'not_started'
     CHECK (contract_status IN ('not_started','draft','sent','signed'))`,
  `ALTER TABLE projects ADD COLUMN IF NOT EXISTS sow_status TEXT NOT NULL DEFAULT 'not_started'
     CHECK (sow_status IN ('not_started','draft','sent','signed'))`,
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS agreed_scope TEXT",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS deliverables TEXT",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS payment_terms TEXT",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS contract_url TEXT",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS sow_url TEXT",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS contract_signed_date DATE",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS sow_agreed_date DATE",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS total_amount NUMERIC(14,2)",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'USD'",
  `ALTER TABLE projects ADD COLUMN IF NOT EXISTS progress_percent INT NOT NULL DEFAULT 0
     CHECK (progress_percent >= 0 AND progress_percent <= 100)`,
  `CREATE TABLE IF NOT EXISTS project_milestones (
     id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     project_id BIGINT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
     title TEXT NOT NULL, description TEXT, due_date DATE,
     status TEXT NOT NULL DEFAULT 'pending'
       CHECK (status IN ('pending','in_progress','done','blocked')),
     sort_order INT NOT NULL DEFAULT 0, completed_at TIMESTAMPTZ,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  "CREATE INDEX IF NOT EXISTS project_milestones_project_idx ON project_milestones (project_id, sort_order, due_date)",
  `CREATE TABLE IF NOT EXISTS project_payments (
     id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     project_id BIGINT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
     label TEXT NOT NULL, amount NUMERIC(14,2) NOT NULL DEFAULT 0,
     currency TEXT NOT NULL DEFAULT 'USD', due_date DATE,
     status TEXT NOT NULL DEFAULT 'pending'
       CHECK (status IN ('pending','invoiced','paid','overdue','cancelled')),
     paid_date DATE, invoice_ref TEXT, notes TEXT,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  "CREATE INDEX IF NOT EXISTS project_payments_project_idx ON project_payments (project_id, due_date)",
];
let deliveryReady: Promise<void> | null = null;
export function ensureDeliverySchema(): Promise<void> {
  if (!deliveryReady) {
    deliveryReady = (async () => {
      const db = sql();
      for (const stmt of DELIVERY_DDL) await db.query(stmt);
    })().catch((err) => { deliveryReady = null; throw err; });
  }
  return deliveryReady;
}
export const money = (v: string | number | null | undefined): number => {
  const n = Number(v ?? 0); return Number.isFinite(n) ? n : 0;
};
export function formatMoney(v: string | number | null | undefined, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency: currency || "USD", maximumFractionDigits: 2 }).format(money(v));
  } catch { return `${currency || "USD"} ${money(v).toFixed(2)}`; }
}
export function effectiveProgress(p: Project): number {
  if ((p.milestone_total ?? 0) > 0) return Math.round(((p.milestone_done ?? 0) / (p.milestone_total ?? 1)) * 100);
  return Math.max(0, Math.min(100, p.progress_percent ?? 0));
}
export const isOverdueDate = (d: string | null | undefined): boolean =>
  !!d && d < new Date().toISOString().slice(0, 10);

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
  p.contract_status, p.sow_status, p.agreed_scope, p.deliverables, p.payment_terms,
  p.contract_url, p.sow_url, p.contract_signed_date::text AS contract_signed_date,
  p.sow_agreed_date::text AS sow_agreed_date, p.total_amount, p.currency, p.progress_percent,
  c.name AS client_name, c.company AS client_company, l.name AS lead_name,
  (SELECT count(*)::int FROM project_milestones m WHERE m.project_id = p.id) AS milestone_total,
  (SELECT count(*)::int FROM project_milestones m WHERE m.project_id = p.id AND m.status = 'done') AS milestone_done,
  (SELECT m.title FROM project_milestones m WHERE m.project_id = p.id AND m.status <> 'done'
     ORDER BY m.due_date NULLS LAST, m.sort_order, m.id LIMIT 1) AS next_milestone_title,
  (SELECT m.due_date::text FROM project_milestones m WHERE m.project_id = p.id AND m.status <> 'done'
     ORDER BY m.due_date NULLS LAST, m.sort_order, m.id LIMIT 1) AS next_milestone_due,
  (SELECT COALESCE(sum(pp.amount),0) FROM project_payments pp WHERE pp.project_id = p.id
     AND pp.status IN ('pending','invoiced','overdue')) AS payment_outstanding,
  (SELECT COALESCE(sum(pp.amount),0) FROM project_payments pp WHERE pp.project_id = p.id
     AND pp.status = 'paid') AS payment_paid_total,
  (SELECT count(*)::int FROM project_payments pp WHERE pp.project_id = p.id
     AND (pp.status = 'overdue' OR (pp.status IN ('pending','invoiced') AND pp.due_date < CURRENT_DATE)))
     AS payment_overdue_count`;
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
  await ensureDeliverySchema();
  const { where, params } = projectFilters(opts.q, opts.status, opts.clientId); const db = sql();
  const count = (await db.query(`SELECT count(*)::int AS n ${PROJECT_FROM} ${where}`, params)) as Array<{ n: number }>;
  const projects = (await db.query(
    `SELECT ${PROJECT_SELECT} ${PROJECT_FROM} ${where} ORDER BY p.updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, opts.pageSize, (opts.page - 1) * opts.pageSize])) as Project[];
  return { projects, total: count[0]?.n ?? 0 };
}
export async function projectStats() {
  await ensureDeliverySchema();
  const rows = (await sql().query("SELECT status, count(*)::int AS n FROM projects GROUP BY status")) as Array<{ status: string; n: number }>;
  const byStatus: Record<string, number> = {}; let total = 0;
  for (const r of rows) { byStatus[r.status] = r.n; total += r.n; }
  const active = total - (byStatus.delivered ?? 0) - (byStatus.cancelled ?? 0);
  return { total, byStatus, active };
}
export async function getProject(id: number): Promise<Project | null> {
  await ensureDeliverySchema();
  const rows = (await sql().query(`SELECT ${PROJECT_SELECT} ${PROJECT_FROM} WHERE p.id = $1`, [id])) as Project[];
  return rows[0] ?? null;
}
export async function listClientProjects(clientId: number): Promise<Project[]> {
  await ensureDeliverySchema();
  return (await sql().query(
    `SELECT ${PROJECT_SELECT} ${PROJECT_FROM} WHERE p.client_id = $1 ORDER BY p.updated_at DESC`, [clientId])) as Project[];
}
export type ProjectInput = { clientId: number | null; leadId: number | null; name: string; service: string | null; status: ProjectStatus; budget: string | null; startDate: string | null; targetDate: string | null; notes: string | null;
  totalAmount?: number | null; currency?: string; progressPercent?: number };
export async function createProject(f: ProjectInput): Promise<number> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `INSERT INTO projects (client_id, lead_id, name, service, status, budget, start_date, target_date, notes, total_amount, currency, progress_percent)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
    [f.clientId, f.leadId, f.name, f.service, f.status, f.budget, f.startDate, f.targetDate, f.notes,
     f.totalAmount ?? null, f.currency || "USD", f.progressPercent ?? 0])) as Array<{ id: number }>;
  return rows[0].id;
}
export async function updateProject(id: number, f: Omit<ProjectInput, "leadId">): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `UPDATE projects SET client_id=$1, name=$2, service=$3, status=$4, budget=$5, start_date=$6, target_date=$7, notes=$8,
       total_amount=$9, currency=$10, progress_percent=$11, updated_at=now()
     WHERE id=$12 RETURNING id`,
    [f.clientId, f.name, f.service, f.status, f.budget, f.startDate, f.targetDate, f.notes,
     f.totalAmount ?? null, f.currency || "USD", f.progressPercent ?? 0, id])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function exportProjects(q: string, status: string, clientId: number | null): Promise<Project[]> {
  await ensureDeliverySchema();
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


/* ---------------- Project delivery: contract/SOW, milestones, payments ---------------- */
export type ContractInput = {
  contractStatus: DocStatus; sowStatus: DocStatus;
  agreedScope: string | null; deliverables: string | null; paymentTerms: string | null;
  contractUrl: string | null; sowUrl: string | null;
  contractSignedDate: string | null; sowAgreedDate: string | null;
};
export async function updateProjectContract(id: number, f: ContractInput): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `UPDATE projects SET contract_status=$1, sow_status=$2, agreed_scope=$3, deliverables=$4,
       payment_terms=$5, contract_url=$6, sow_url=$7, contract_signed_date=$8, sow_agreed_date=$9,
       updated_at=now() WHERE id=$10 RETURNING id`,
    [f.contractStatus, f.sowStatus, f.agreedScope, f.deliverables, f.paymentTerms,
     f.contractUrl, f.sowUrl, f.contractSignedDate, f.sowAgreedDate, id])) as Array<{ id: number }>;
  return rows.length > 0;
}

const MILESTONE_COLS = "id, project_id, title, description, due_date::text AS due_date, status, sort_order, completed_at, created_at, updated_at";
export async function listMilestones(projectId: number): Promise<Milestone[]> {
  await ensureDeliverySchema();
  return (await sql().query(
    `SELECT ${MILESTONE_COLS} FROM project_milestones WHERE project_id=$1
     ORDER BY sort_order, due_date NULLS LAST, id`, [projectId])) as Milestone[];
}
export type MilestoneInput = { title: string; description: string | null; dueDate: string | null; status: MilestoneStatus; sortOrder: number };
export async function createMilestone(projectId: number, f: MilestoneInput): Promise<number> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `INSERT INTO project_milestones (project_id, title, description, due_date, status, sort_order, completed_at)
     VALUES ($1,$2,$3,$4,$5,$6, CASE WHEN $5='done' THEN now() ELSE NULL END) RETURNING id`,
    [projectId, f.title, f.description, f.dueDate, f.status, f.sortOrder])) as Array<{ id: number }>;
  await sql().query("UPDATE projects SET updated_at=now() WHERE id=$1", [projectId]);
  return rows[0].id;
}
export async function updateMilestone(id: number, projectId: number, f: MilestoneInput): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `UPDATE project_milestones SET title=$1, description=$2, due_date=$3, status=$4, sort_order=$5,
       completed_at = CASE WHEN $4='done' THEN COALESCE(completed_at, now()) ELSE NULL END,
       updated_at=now() WHERE id=$6 AND project_id=$7 RETURNING id`,
    [f.title, f.description, f.dueDate, f.status, f.sortOrder, id, projectId])) as Array<{ id: number }>;
  if (rows.length) await sql().query("UPDATE projects SET updated_at=now() WHERE id=$1", [projectId]);
  return rows.length > 0;
}
export async function deleteMilestone(id: number, projectId: number): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    "DELETE FROM project_milestones WHERE id=$1 AND project_id=$2 RETURNING id", [id, projectId])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function markMilestoneDone(id: number, projectId: number): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `UPDATE project_milestones SET status='done', completed_at=now(), updated_at=now()
     WHERE id=$1 AND project_id=$2 RETURNING id`, [id, projectId])) as Array<{ id: number }>;
  if (rows.length) await sql().query("UPDATE projects SET updated_at=now() WHERE id=$1", [projectId]);
  return rows.length > 0;
}

const PAYMENT_COLS = "id, project_id, label, amount, currency, due_date::text AS due_date, status, paid_date::text AS paid_date, invoice_ref, notes, created_at, updated_at";
export async function listPayments(projectId: number): Promise<Payment[]> {
  await ensureDeliverySchema();
  return (await sql().query(
    `SELECT ${PAYMENT_COLS} FROM project_payments WHERE project_id=$1
     ORDER BY due_date NULLS LAST, id`, [projectId])) as Payment[];
}
export type PaymentInput = { label: string; amount: number; currency: string; dueDate: string | null;
  status: PaymentStatus; paidDate: string | null; invoiceRef: string | null; notes: string | null };
export async function createPayment(projectId: number, f: PaymentInput): Promise<number> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `INSERT INTO project_payments (project_id, label, amount, currency, due_date, status, paid_date, invoice_ref, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [projectId, f.label, f.amount, f.currency, f.dueDate, f.status,
     f.status === "paid" ? f.paidDate : null, f.invoiceRef, f.notes])) as Array<{ id: number }>;
  await sql().query("UPDATE projects SET updated_at=now() WHERE id=$1", [projectId]);
  return rows[0].id;
}
export async function updatePayment(id: number, projectId: number, f: PaymentInput): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `UPDATE project_payments SET label=$1, amount=$2, currency=$3, due_date=$4, status=$5,
       paid_date=$6, invoice_ref=$7, notes=$8, updated_at=now()
     WHERE id=$9 AND project_id=$10 RETURNING id`,
    [f.label, f.amount, f.currency, f.dueDate, f.status,
     f.status === "paid" ? f.paidDate : null, f.invoiceRef, f.notes, id, projectId])) as Array<{ id: number }>;
  if (rows.length) await sql().query("UPDATE projects SET updated_at=now() WHERE id=$1", [projectId]);
  return rows.length > 0;
}
export async function deletePayment(id: number, projectId: number): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    "DELETE FROM project_payments WHERE id=$1 AND project_id=$2 RETURNING id", [id, projectId])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function markPaymentPaid(id: number, projectId: number): Promise<boolean> {
  await ensureDeliverySchema();
  const rows = (await sql().query(
    `UPDATE project_payments SET status='paid', paid_date=COALESCE(paid_date, CURRENT_DATE), updated_at=now()
     WHERE id=$1 AND project_id=$2 RETURNING id`, [id, projectId])) as Array<{ id: number }>;
  if (rows.length) await sql().query("UPDATE projects SET updated_at=now() WHERE id=$1", [projectId]);
  return rows.length > 0;
}

export type PaymentTotals = { invoiced: number; paid: number; outstanding: number; overdue: number; overdueCount: number };
export function paymentTotals(payments: Payment[]): PaymentTotals {
  const t: PaymentTotals = { invoiced: 0, paid: 0, outstanding: 0, overdue: 0, overdueCount: 0 };
  for (const pay of payments) {
    const amt = money(pay.amount);
    if (pay.status === "invoiced" || pay.status === "paid" || pay.status === "overdue") t.invoiced += amt;
    if (pay.status === "paid") t.paid += amt;
    if (pay.status === "pending" || pay.status === "invoiced" || pay.status === "overdue") t.outstanding += amt;
    if (pay.status === "overdue" || ((pay.status === "pending" || pay.status === "invoiced") && isOverdueDate(pay.due_date))) {
      t.overdue += amt; t.overdueCount += 1;
    }
  }
  return t;
}

export type DeliveryStats = {
  workInProgress: number; milestonesDueSoon: number; milestonesOverdue: number;
  paymentsOverdue: number;
  outstandingByCurrency: Array<{ currency: string; amount: string | number }>;
};
export async function deliveryStats(): Promise<DeliveryStats> {
  await ensureDeliverySchema();
  const db = sql();
  const counts = (await db.query(
    `SELECT
       (SELECT count(*)::int FROM projects WHERE status IN ('in_progress','review')) AS wip,
       (SELECT count(*)::int FROM project_milestones WHERE status <> 'done'
          AND due_date IS NOT NULL AND due_date <= CURRENT_DATE + 7) AS ms_due,
       (SELECT count(*)::int FROM project_milestones WHERE status <> 'done'
          AND due_date < CURRENT_DATE) AS ms_overdue,
       (SELECT count(*)::int FROM project_payments
          WHERE status = 'overdue' OR (status IN ('pending','invoiced') AND due_date < CURRENT_DATE)) AS pay_overdue`)) as Array<{ wip: number; ms_due: number; ms_overdue: number; pay_overdue: number }>;
  const outstanding = (await db.query(
    `SELECT currency, COALESCE(sum(amount),0) AS amount FROM project_payments
     WHERE status IN ('pending','invoiced','overdue') GROUP BY currency ORDER BY currency`)) as Array<{ currency: string; amount: string | number }>;
  return {
    workInProgress: counts[0]?.wip ?? 0,
    milestonesDueSoon: counts[0]?.ms_due ?? 0,
    milestonesOverdue: counts[0]?.ms_overdue ?? 0,
    paymentsOverdue: counts[0]?.pay_overdue ?? 0,
    outstandingByCurrency: outstanding.filter((r) => money(r.amount) > 0),
  };
}

/* ---------------- Invoices ---------------- */
export const INVOICE_STATUSES = ["draft", "sent", "paid", "overdue", "cancelled"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export type Invoice = {
  id: number; client_id: number | null; project_id: number | null;
  invoice_number: string | null; title: string; amount: string | number;
  currency: string; status: InvoiceStatus;
  issued_date: string | null; due_date: string | null; paid_date: string | null;
  notes: string | null; file_name: string | null; file_type: string | null;
  has_file: boolean; created_at: string; updated_at: string;
  client_name?: string | null; client_company?: string | null; project_name?: string | null;
};

const INVOICE_DDL = [
  `CREATE TABLE IF NOT EXISTS project_invoices (
     id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     client_id BIGINT REFERENCES clients (id) ON DELETE SET NULL,
     project_id BIGINT REFERENCES projects (id) ON DELETE SET NULL,
     invoice_number TEXT, title TEXT NOT NULL,
     amount NUMERIC(14,2) NOT NULL DEFAULT 0,
     currency TEXT NOT NULL DEFAULT 'AED',
     status TEXT NOT NULL DEFAULT 'draft'
       CHECK (status IN ('draft','sent','paid','overdue','cancelled')),
     issued_date DATE, due_date DATE, paid_date DATE, notes TEXT,
     file_name TEXT, file_type TEXT, file_data TEXT,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  "CREATE INDEX IF NOT EXISTS project_invoices_status_idx ON project_invoices (status)",
  "CREATE INDEX IF NOT EXISTS project_invoices_project_idx ON project_invoices (project_id)",
  "CREATE INDEX IF NOT EXISTS project_invoices_client_idx ON project_invoices (client_id)",
];
let invoiceReady: Promise<void> | null = null;
export function ensureInvoiceSchema(): Promise<void> {
  if (!invoiceReady) {
    invoiceReady = (async () => {
      const db = sql();
      for (const stmt of INVOICE_DDL) await db.query(stmt);
    })().catch((err) => { invoiceReady = null; throw err; });
  }
  return invoiceReady;
}

const INVOICE_SELECT = `i.id, i.client_id, i.project_id, i.invoice_number, i.title, i.amount,
  i.currency, i.status, i.issued_date::text AS issued_date, i.due_date::text AS due_date,
  i.paid_date::text AS paid_date, i.notes, i.file_name, i.file_type,
  (i.file_data IS NOT NULL) AS has_file, i.created_at, i.updated_at,
  c.name AS client_name, c.company AS client_company, p.name AS project_name`;
const INVOICE_FROM = `FROM project_invoices i
  LEFT JOIN clients c ON c.id = i.client_id LEFT JOIN projects p ON p.id = i.project_id`;

function invoiceFilters(q: string, status: string, projectId: number | null) {
  const clauses: string[] = []; const params: unknown[] = [];
  if ((INVOICE_STATUSES as readonly string[]).includes(status)) {
    params.push(status); clauses.push(`i.status = $${params.length}`);
  }
  if (projectId) { params.push(projectId); clauses.push(`i.project_id = $${params.length}`); }
  if (q) {
    params.push(like(q)); const p = `$${params.length}`;
    clauses.push(`(i.title ILIKE ${p} OR i.invoice_number ILIKE ${p} OR i.notes ILIKE ${p}
      OR c.name ILIKE ${p} OR c.company ILIKE ${p} OR p.name ILIKE ${p})`);
  }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}

export async function listInvoices(opts: {
  q: string; status: string; projectId: number | null; page: number; pageSize: number;
}) {
  await ensureInvoiceSchema();
  const { where, params } = invoiceFilters(opts.q, opts.status, opts.projectId);
  const db = sql();
  const count = (await db.query(
    `SELECT count(*)::int AS n ${INVOICE_FROM} ${where}`, params)) as Array<{ n: number }>;
  const invoices = (await db.query(
    `SELECT ${INVOICE_SELECT} ${INVOICE_FROM} ${where}
     ORDER BY i.issued_date DESC NULLS LAST, i.created_at DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, opts.pageSize, (opts.page - 1) * opts.pageSize])) as Invoice[];
  return { invoices, total: count[0]?.n ?? 0 };
}
export async function listProjectInvoices(projectId: number): Promise<Invoice[]> {
  await ensureInvoiceSchema();
  return (await sql().query(
    `SELECT ${INVOICE_SELECT} ${INVOICE_FROM} WHERE i.project_id = $1
     ORDER BY i.issued_date DESC NULLS LAST, i.created_at DESC LIMIT 100`,
    [projectId])) as Invoice[];
}
export async function exportInvoices(q: string, status: string, projectId: number | null): Promise<Invoice[]> {
  await ensureInvoiceSchema();
  const { where, params } = invoiceFilters(q, status, projectId);
  return (await sql().query(
    `SELECT ${INVOICE_SELECT} ${INVOICE_FROM} ${where}
     ORDER BY i.created_at DESC LIMIT 5000`, params)) as Invoice[];
}

export type InvoiceTotals = {
  currency: string; sent: number; outstanding: number; paid: number; overdue: number; draft: number;
};
/** Per-currency totals: sent = ever sent (sent+overdue+paid), outstanding = sent+overdue unpaid. */
export async function invoiceTotals(): Promise<InvoiceTotals[]> {
  await ensureInvoiceSchema();
  const rows = (await sql().query(
    `SELECT currency,
       COALESCE(sum(amount) FILTER (WHERE status IN ('sent','overdue','paid')),0) AS sent,
       COALESCE(sum(amount) FILTER (WHERE status IN ('sent','overdue')),0) AS outstanding,
       COALESCE(sum(amount) FILTER (WHERE status = 'paid'),0) AS paid,
       COALESCE(sum(amount) FILTER (WHERE status = 'overdue'
         OR (status = 'sent' AND due_date < CURRENT_DATE)),0) AS overdue,
       COALESCE(sum(amount) FILTER (WHERE status = 'draft'),0) AS draft
     FROM project_invoices GROUP BY currency ORDER BY currency`)) as Array<Record<string, string | number>>;
  return rows.map((r) => ({
    currency: String(r.currency), sent: money(r.sent), outstanding: money(r.outstanding),
    paid: money(r.paid), overdue: money(r.overdue), draft: money(r.draft),
  }));
}

export type InvoiceInput = {
  clientId: number | null; projectId: number | null;
  invoiceNumber: string | null; title: string; amount: number; currency: string;
  status: InvoiceStatus; issuedDate: string | null; dueDate: string | null;
  paidDate: string | null; notes: string | null;
  fileName?: string | null; fileType?: string | null; fileData?: string | null;
};
export async function createInvoice(f: InvoiceInput): Promise<number> {
  await ensureInvoiceSchema();
  const rows = (await sql().query(
    `INSERT INTO project_invoices (client_id, project_id, invoice_number, title, amount, currency,
       status, issued_date, due_date, paid_date, notes, file_name, file_type, file_data)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
    [f.clientId, f.projectId, f.invoiceNumber, f.title, f.amount, f.currency, f.status,
     f.issuedDate, f.dueDate, f.status === "paid" ? f.paidDate : null, f.notes,
     f.fileName ?? null, f.fileType ?? null, f.fileData ?? null])) as Array<{ id: number }>;
  return rows[0].id;
}
/** When no new file is supplied (fileData undefined) the existing upload is kept. */
export async function updateInvoice(id: number, f: InvoiceInput): Promise<boolean> {
  await ensureInvoiceSchema();
  const rows = (await sql().query(
    `UPDATE project_invoices SET client_id=$1, project_id=$2, invoice_number=$3, title=$4,
       amount=$5, currency=$6, status=$7, issued_date=$8, due_date=$9, paid_date=$10, notes=$11,
       file_name = CASE WHEN $12 THEN $13 ELSE file_name END,
       file_type = CASE WHEN $12 THEN $14 ELSE file_type END,
       file_data = CASE WHEN $12 THEN $15 ELSE file_data END,
       updated_at=now() WHERE id=$16 RETURNING id`,
    [f.clientId, f.projectId, f.invoiceNumber, f.title, f.amount, f.currency, f.status,
     f.issuedDate, f.dueDate, f.status === "paid" ? f.paidDate : null, f.notes,
     f.fileData !== undefined, f.fileName ?? null, f.fileType ?? null, f.fileData ?? null,
     id])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function deleteInvoice(id: number): Promise<boolean> {
  await ensureInvoiceSchema();
  const rows = (await sql().query(
    "DELETE FROM project_invoices WHERE id=$1 RETURNING id", [id])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function markInvoicePaid(id: number): Promise<boolean> {
  await ensureInvoiceSchema();
  const rows = (await sql().query(
    `UPDATE project_invoices SET status='paid', paid_date=COALESCE(paid_date, CURRENT_DATE),
       updated_at=now() WHERE id=$1 RETURNING id`, [id])) as Array<{ id: number }>;
  return rows.length > 0;
}
export async function getInvoiceFile(id: number): Promise<{
  file_name: string | null; file_type: string | null; file_data: string;
} | null> {
  await ensureInvoiceSchema();
  const rows = (await sql().query(
    "SELECT file_name, file_type, file_data FROM project_invoices WHERE id=$1 AND file_data IS NOT NULL",
    [id])) as Array<{ file_name: string | null; file_type: string | null; file_data: string }>;
  return rows[0] ?? null;
}
export async function listProjectOptions(): Promise<Array<{ id: number; name: string; client_id: number | null }>> {
  await ensureDeliverySchema();
  return (await sql().query(
    "SELECT id, name, client_id FROM projects ORDER BY updated_at DESC LIMIT 500",
  )) as Array<{ id: number; name: string; client_id: number | null }>;
}

/* ---------------- Initial projects import (idempotent seed) ---------------- */
/* Privacy: this public codebase seeds only project names/status/progress.
   Financial amounts and payment records are entered privately in the admin
   CRM (or via a private SQL file kept outside this repo) — never here. */
type SeedProject = {
  client: string; clientNotes: string; project: string; service: string;
  status: ProjectStatus; progress: number; notes: string;
};
const INITIAL_PROJECTS: SeedProject[] = [
  {
    client: "SkoolSy", clientNotes: "Own product of School Shaik Private Limited.",
    project: "SkoolSy", service: "Own product", status: "in_progress", progress: 75,
    notes: "Our own product. 75% completed, in progress.",
  },
  {
    client: "Taqaddum Assessments", clientNotes: "Arabic assessment platform client. On support.",
    project: "Taqaddum Assessments", service: "Assessment platform", status: "support",
    progress: 100,
    notes: "100% completed. Now on support — supporting the client with any requests.",
  },
  {
    client: "Book Any Boat", clientNotes: "Project delivered.",
    project: "Book Any Boat", service: "Web / SaaS", status: "delivered", progress: 100,
    notes: "Project delivered.",
  },
  {
    client: "EngineersHive", clientNotes: "Core part built and delivered.",
    project: "EngineersHive", service: "Web / SaaS", status: "delivered", progress: 100,
    notes: "Core part built and delivered.",
  },
  {
    client: "AES App", clientNotes: "In progress.",
    project: "AES App", service: "Mobile app", status: "in_progress", progress: 60,
    notes: "60% completed, in progress.",
  },
  {
    client: "GBS", clientNotes: "Content development delivered.",
    project: "GBS Content Development", service: "Content development", status: "delivered",
    progress: 100,
    notes: "Content development delivered.",
  },
];

/**
 * Seeds the initial clients/projects (names, status and progress only — no
 * financial amounts or payment records). Idempotent: a client is matched by
 * name/company and a project by name, so re-clicking the import button never
 * creates duplicates and never overwrites later edits.
 */
export async function importInitialProjects(): Promise<{ created: number; skipped: number }> {
  await ensureDeliverySchema();
  await ensureInvoiceSchema();
  const db = sql();
  let created = 0; let skipped = 0;
  for (const seed of INITIAL_PROJECTS) {
    const existingProject = (await db.query(
      "SELECT id FROM projects WHERE lower(name) = lower($1) ORDER BY id LIMIT 1",
      [seed.project])) as Array<{ id: number }>;
    if (existingProject[0]) { skipped += 1; continue; }

    const existingClient = (await db.query(
      `SELECT id FROM clients WHERE lower(name) = lower($1) OR lower(company) = lower($1)
       ORDER BY id LIMIT 1`, [seed.client])) as Array<{ id: number }>;
    const clientId = existingClient[0]?.id ?? await createClient({
      name: seed.client, company: seed.client, email: null, whatsapp: null, country: null,
      status: "active", notes: seed.clientNotes,
    });
    const projectId = await createProject({
      clientId, leadId: null, name: seed.project, service: seed.service, status: seed.status,
      budget: null, startDate: null, targetDate: null, notes: seed.notes,
      totalAmount: null, currency: "AED", progressPercent: seed.progress,
    });
    await addActivity({
      clientId, projectId, type: "note",
      summary: `Imported initial project data: ${seed.project} — ${seed.status.replaceAll("_", " ")}, ${seed.progress}% complete.`,
    });
    created += 1;
  }
  return { created, skipped };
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
