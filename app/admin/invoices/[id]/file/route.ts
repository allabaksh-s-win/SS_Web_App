import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured } from "@/lib/leads";
import { getInvoiceFile } from "@/lib/crm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set(["application/pdf", "image/png", "image/jpeg"]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  if (!dbConfigured()) return new Response("Database not configured", { status: 503 });
  const { id: idRaw } = await params;
  const id = Number(idRaw);
  if (!Number.isInteger(id) || id <= 0) return new Response("Not found", { status: 404 });
  try {
    const file = await getInvoiceFile(id);
    if (!file) return new Response("No file for this invoice", { status: 404 });
    const type = file.file_type && ALLOWED_TYPES.has(file.file_type)
      ? file.file_type : "application/octet-stream";
    const name = (file.file_name || `invoice-${id}`)
      .replace(/[^\w.\- ]+/g, "_").slice(0, 160);
    const bytes = Buffer.from(file.file_data, "base64");
    return new Response(bytes, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(bytes.length),
        "Content-Disposition": `inline; filename="${name}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Could not load invoice file", { status: 502 });
  }
}
