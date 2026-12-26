import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured } from "@/lib/leads";
import { CLIENT_STATUSES, csvResponse, exportClients } from "@/lib/crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  if (!dbConfigured()) return new Response("Database not configured", { status: 503 });
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
  const statusParam = url.searchParams.get("status") || "";
  const status = (CLIENT_STATUSES as readonly string[]).includes(statusParam) ? statusParam : "";
  try {
    const clients = await exportClients(q, status);
    return csvResponse(
      "school-shaik-clients.csv",
      ["id", "created_at", "name", "company", "email", "whatsapp", "country", "status", "notes"],
      clients.map((c) => [c.id, c.created_at, c.name, c.company, c.email, c.whatsapp, c.country, c.status, c.notes]),
    );
  } catch {
    return new Response("Could not export clients", { status: 502 });
  }
}
