import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured } from "@/lib/leads";
import { INVOICE_STATUSES, csvResponse, exportInvoices } from "@/lib/crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  if (!dbConfigured()) return new Response("Database not configured", { status: 503 });
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
  const statusParam = url.searchParams.get("status") || "";
  const status = (INVOICE_STATUSES as readonly string[]).includes(statusParam) ? statusParam : "";
  const projectRaw = Number(url.searchParams.get("project"));
  const projectId = Number.isInteger(projectRaw) && projectRaw > 0 ? projectRaw : null;
  try {
    const invoices = await exportInvoices(q, status, projectId);
    return csvResponse(
      "school-shaik-invoices.csv",
      ["id", "created_at", "invoice_number", "title", "client", "project", "amount", "currency",
       "status", "issued_date", "due_date", "paid_date", "file_name", "notes"],
      invoices.map((i) => [
        i.id, i.created_at, i.invoice_number, i.title,
        i.client_company || i.client_name, i.project_name, i.amount, i.currency,
        i.status, i.issued_date, i.due_date, i.paid_date, i.file_name, i.notes,
      ]),
    );
  } catch {
    return new Response("Could not export invoices", { status: 502 });
  }
}
