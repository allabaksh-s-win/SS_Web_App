import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured } from "@/lib/leads";
import { PROJECT_STATUSES, csvResponse, exportProjects } from "@/lib/crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  if (!dbConfigured()) return new Response("Database not configured", { status: 503 });
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
  const statusParam = url.searchParams.get("status") || "";
  const status = (PROJECT_STATUSES as readonly string[]).includes(statusParam) ? statusParam : "";
  const clientRaw = Number(url.searchParams.get("client"));
  const clientId = Number.isInteger(clientRaw) && clientRaw > 0 ? clientRaw : null;
  try {
    const projects = await exportProjects(q, status, clientId);
    return csvResponse(
      "school-shaik-projects.csv",
      ["id", "created_at", "name", "client", "service", "status", "budget", "start_date", "target_date", "lead_id", "notes",
       "contract_status", "sow_status", "contract_signed_date", "sow_agreed_date", "total_amount", "currency",
       "progress_percent", "milestones_done", "milestones_total", "next_milestone", "next_milestone_due",
       "payment_outstanding", "payment_paid_total", "payment_overdue_count", "agreed_scope", "deliverables", "payment_terms"],
      projects.map((p) => [
        p.id, p.created_at, p.name, p.client_company || p.client_name, p.service, p.status,
        p.budget, p.start_date, p.target_date, p.lead_id, p.notes,
        p.contract_status, p.sow_status, p.contract_signed_date, p.sow_agreed_date, p.total_amount, p.currency,
        p.progress_percent, p.milestone_done, p.milestone_total, p.next_milestone_title, p.next_milestone_due,
        p.payment_outstanding, p.payment_paid_total, p.payment_overdue_count, p.agreed_scope, p.deliverables, p.payment_terms,
      ]),
    );
  } catch {
    return new Response("Could not export projects", { status: 502 });
  }
}
