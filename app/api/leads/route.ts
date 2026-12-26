import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

type Lead = {
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  country: string;
  service: string;
  budget: string;
  timeline: string;
  message: string;
};

function clean(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Turnstile not configured.
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

async function emailLead(lead: Lead): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (!apiKey || !to) return false;
  const from = process.env.LEAD_FROM_EMAIL || "School Shaik Website <onboarding@resend.dev>";
  const rows: Array<[string, string]> = [
    ["Name", lead.name],
    ["Company", lead.company],
    ["Email", lead.email],
    ["WhatsApp", lead.whatsapp],
    ["Country", lead.country],
    ["Service", lead.service],
    ["Budget", lead.budget],
    ["Timeline", lead.timeline],
    ["Message", lead.message],
  ];
  const html = `<h2>New School Shaik enquiry</h2>${rows
    .map(([k, v]) => `<p><strong>${k}:</strong> ${escapeHtml(v || "-")}</p>`)
    .join("")}`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: lead.email,
        subject: `New enquiry: ${lead.service} — ${lead.name}`,
        html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function saveLead(lead: Lead): Promise<boolean> {
  const url = process.env.DATABASE_URL;
  if (!url) return false;
  try {
    const sql = neon(url);
    await sql`
      INSERT INTO leads (name, company, email, whatsapp, country, service, budget, timeline, message, source, status)
      VALUES (${lead.name}, ${lead.company || null}, ${lead.email}, ${lead.whatsapp || null},
              ${lead.country}, ${lead.service}, ${lead.budget || null}, ${lead.timeline || null},
              ${lead.message}, 'website', 'new')`;
    return true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (clean(body.website)) {
    return NextResponse.json({ ok: true });
  }

  const lead: Lead = {
    name: clean(body.name, 120),
    company: clean(body.company, 160),
    email: clean(body.email, 200),
    whatsapp: clean(body.whatsapp, 40),
    country: clean(body.country, 80),
    service: clean(body.service, 80),
    budget: clean(body.budget, 40),
    timeline: clean(body.timeline, 40),
    message: clean(body.message, 4000),
  };

  if (!lead.name || !lead.country || !lead.service || !lead.message) {
    return NextResponse.json({ error: "Please complete the required fields." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const turnstileOk = await verifyTurnstile(clean(body["cf-turnstile-response"], 2000));
  if (!turnstileOk) {
    return NextResponse.json({ error: "Spam check failed. Please try again." }, { status: 400 });
  }

  const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.LEAD_NOTIFY_EMAIL);
  const dbConfigured = Boolean(process.env.DATABASE_URL);
  if (!emailConfigured && !dbConfigured) {
    // Never silently drop a lead: tell the visitor clearly.
    return NextResponse.json(
      { error: "Our enquiry form is not configured yet. Please contact us on WhatsApp instead." },
      { status: 503 },
    );
  }

  // Email first, so a paused/unavailable database can never lose a lead.
  const emailed = emailConfigured ? await emailLead(lead) : false;
  const saved = dbConfigured ? await saveLead(lead) : false;

  if (!emailed && !saved) {
    return NextResponse.json(
      { error: "We could not deliver your enquiry right now. Please try again or contact us on WhatsApp." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
