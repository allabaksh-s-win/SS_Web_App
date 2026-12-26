import { isAdmin } from "@/lib/admin-auth";
import { LEAD_STATUSES, dbConfigured, exportLeads, type Lead } from "@/lib/leads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  // Prevent spreadsheet formula injection from lead-submitted text.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!dbConfigured()) {
    return new Response("Database not configured", { status: 503 });
  }
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
  const statusParam = url.searchParams.get("status") || "";
  const status = (LEAD_STATUSES as readonly string[]).includes(statusParam) ? statusParam : "";
  let leads: Lead[];
  try {
    leads = await exportLeads(q, status);
  } catch {
    return new Response("Could not export leads", { status: 502 });
  }
  const header = [
    "id", "created_at", "name", "company", "email", "whatsapp", "country",
    "service", "budget", "timeline", "status", "owner", "next_follow_up", "source", "message",
  ];
  const lines = [
    header.join(","),
    ...leads.map((l) =>
      [
        l.id, l.created_at, l.name, l.company, l.email, l.whatsapp, l.country,
        l.service, l.budget, l.timeline, l.status, l.owner, l.next_follow_up, l.source, l.message,
      ].map(csvCell).join(","),
    ),
  ];
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="school-shaik-leads.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
