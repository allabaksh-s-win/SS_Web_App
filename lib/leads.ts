import { neon } from "@neondatabase/serverless";

/** Server-only lead queries against Neon. Never import from client components. */

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "discovery",
  "proposal",
  "negotiation",
  "won",
  "lost",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type Lead = {
  id: number;
  name: string;
  company: string | null;
  email: string;
  whatsapp: string | null;
  country: string | null;
  service: string | null;
  budget: string | null;
  timeline: string | null;
  message: string | null;
  source: string;
  status: LeadStatus;
  owner: string | null;
  next_follow_up: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadNote = {
  id: number;
  type: string;
  summary: string;
  created_at: string;
};

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL not configured");
  return neon(url);
}

const COLUMNS =
  "id, name, company, email, whatsapp, country, service, budget, timeline, message, source, status, owner, next_follow_up::text AS next_follow_up, created_at, updated_at";

function filters(q: string, status: string): { where: string; params: unknown[] } {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if ((LEAD_STATUSES as readonly string[]).includes(status)) {
    params.push(status);
    clauses.push(`status = $${params.length}`);
  }
  if (q) {
    const pattern = `%${q.replace(/[%_\\]/g, "\\$&")}%`;
    params.push(pattern);
    const p = `$${params.length}`;
    clauses.push(
      `(name ILIKE ${p} OR company ILIKE ${p} OR email ILIKE ${p} OR country ILIKE ${p} OR service ILIKE ${p} OR message ILIKE ${p})`,
    );
  }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", params };
}

export async function listLeads(opts: {
  q: string;
  status: string;
  page: number;
  pageSize: number;
}): Promise<{ leads: Lead[]; total: number }> {
  const { where, params } = filters(opts.q, opts.status);
  const db = sql();
  const countRows = (await db.query(`SELECT count(*)::int AS n FROM leads ${where}`, params)) as Array<{ n: number }>;
  const offset = (opts.page - 1) * opts.pageSize;
  const leads = (await db.query(
    `SELECT ${COLUMNS} FROM leads ${where} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, opts.pageSize, offset],
  )) as Lead[];
  return { leads, total: countRows[0]?.n ?? 0 };
}

export async function leadStats(): Promise<{ total: number; byStatus: Record<string, number> }> {
  const rows = (await sql().query(
    "SELECT status, count(*)::int AS n FROM leads GROUP BY status",
  )) as Array<{ status: string; n: number }>;
  const byStatus: Record<string, number> = {};
  let total = 0;
  for (const r of rows) {
    byStatus[r.status] = r.n;
    total += r.n;
  }
  return { total, byStatus };
}

export async function getLead(id: number): Promise<Lead | null> {
  const rows = (await sql().query(`SELECT ${COLUMNS} FROM leads WHERE id = $1`, [id])) as Lead[];
  return rows[0] ?? null;
}

export async function getLeadNotes(id: number): Promise<LeadNote[]> {
  return (await sql().query(
    "SELECT id, type, summary, created_at FROM activities WHERE lead_id = $1 ORDER BY created_at DESC LIMIT 100",
    [id],
  )) as LeadNote[];
}

export async function updateLead(
  id: number,
  fields: { status: LeadStatus; owner: string | null; nextFollowUp: string | null },
): Promise<boolean> {
  const rows = (await sql().query(
    "UPDATE leads SET status = $1, owner = $2, next_follow_up = $3, updated_at = now() WHERE id = $4 RETURNING id",
    [fields.status, fields.owner, fields.nextFollowUp, id],
  )) as Array<{ id: number }>;
  return rows.length > 0;
}

export async function addLeadNote(id: number, summary: string): Promise<boolean> {
  const rows = (await sql().query(
    "INSERT INTO activities (lead_id, type, summary) VALUES ($1, 'note', $2) RETURNING id",
    [id, summary],
  )) as Array<{ id: number }>;
  if (rows.length) {
    await sql().query("UPDATE leads SET updated_at = now() WHERE id = $1", [id]);
  }
  return rows.length > 0;
}

export async function exportLeads(q: string, status: string): Promise<Lead[]> {
  const { where, params } = filters(q, status);
  return (await sql().query(
    `SELECT ${COLUMNS} FROM leads ${where} ORDER BY created_at DESC LIMIT 5000`,
    params,
  )) as Lead[];
}

export function formatDate(value: string | Date | null): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | Date | null): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}
