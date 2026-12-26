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
      ["id", "created_at", "name", "client", "service", "status", "budget", "start_date", "target_date", "lead_id", "notes"],
      projects.map((p) => [
        p.id, p.created_at, p.name, p.client_company || p.client_name, p.service, p.status,
        p.budget, p.start_date, p.target_date, p.lead_id, p.notes,
      ]),
    );
  } catch {
    return new Response("Could not export projects", { status: 502 });
  }
}
