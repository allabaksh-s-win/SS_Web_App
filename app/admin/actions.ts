"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  adminConfigured,
  clearAdminCookie,
  isAdmin,
  loginLocked,
  recordLoginFailure,
  recordLoginSuccess,
  setAdminCookie,
  sleep,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { LEAD_STATUSES, addLeadNote, updateLead, type LeadStatus } from "@/lib/leads";

async function clientKey(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "unknown";
}

export async function loginAction(formData: FormData): Promise<void> {
  if (!adminConfigured()) redirect("/admin?error=setup");
  const key = await clientKey();
  const password = String(formData.get("password") || "").slice(0, 500);
  if (loginLocked(key)) {
    await sleep(800);
    redirect("/admin?error=locked");
  }
  if (!verifyAdminPassword(password)) {
    recordLoginFailure(key);
    await sleep(800); // slow down guessing; generic error only
    redirect("/admin?error=invalid");
  }
  recordLoginSuccess(key);
  await setAdminCookie();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearAdminCookie();
  redirect("/admin");
}

function parseLeadId(formData: FormData): number | null {
  const id = Number(formData.get("leadId"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function updateLeadAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = parseLeadId(formData);
  if (!id) redirect("/admin");
  const status = String(formData.get("status") || "");
  const owner = String(formData.get("owner") || "").trim().slice(0, 80) || null;
  const followUpRaw = String(formData.get("nextFollowUp") || "").trim();
  let nextFollowUp: string | null = null;
  if (followUpRaw) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(followUpRaw) || Number.isNaN(Date.parse(followUpRaw))) {
      redirect(`/admin/leads/${id}?error=date`);
    }
    nextFollowUp = followUpRaw;
  }
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) {
    redirect(`/admin/leads/${id}?error=status`);
  }
  try {
    await updateLead(id, { status: status as LeadStatus, owner, nextFollowUp });
  } catch {
    redirect(`/admin/leads/${id}?error=db`);
  }
  revalidatePath("/admin");
  revalidatePath(`/admin/leads/${id}`);
  redirect(`/admin/leads/${id}?saved=1`);
}

export async function addNoteAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = parseLeadId(formData);
  if (!id) redirect("/admin");
  const summary = String(formData.get("summary") || "").trim().slice(0, 2000);
  if (!summary) redirect(`/admin/leads/${id}?error=note`);
  try {
    await addLeadNote(id, summary);
  } catch {
    redirect(`/admin/leads/${id}?error=db`);
  }
  revalidatePath(`/admin/leads/${id}`);
  redirect(`/admin/leads/${id}?saved=note`);
}
