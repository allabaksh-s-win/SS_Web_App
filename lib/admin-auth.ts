import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Single-admin password auth (MVP).
 * Env: ADMIN_PASSWORD + ADMIN_SESSION_SECRET (falls back to BETTER_AUTH_SECRET).
 * Server-only: never import this from a client component.
 * Multi-user login (e.g. Better Auth) can replace this later.
 */

export const ADMIN_COOKIE = "ss_admin";
const SESSION_DAYS = 7;

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "";
}
function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.BETTER_AUTH_SECRET || "";
}

/** True only when a reasonably strong password + secret are configured. */
export function adminConfigured(): boolean {
  return adminPassword().length >= 10 && sessionSecret().length >= 16;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Timing-safe password check (both sides hashed to equal length first). */
export function verifyAdminPassword(candidate: string): boolean {
  if (!adminConfigured() || !candidate) return false;
  return timingSafeEqual(sha256(candidate), sha256(adminPassword()));
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(now = Date.now()): string {
  const exp = Math.floor(now / 1000) + SESSION_DAYS * 24 * 60 * 60;
  const payload = `admin.${exp}`;
  return `v1.${exp}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()): boolean {
  if (!token || !adminConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp * 1000 <= now) return false;
  const expected = Buffer.from(sign(`admin.${exp}`));
  const given = Buffer.from(parts[2]);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export async function setAdminCookie(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearAdminCookie(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/admin",
    maxAge: 0,
  });
}

/* Best-effort in-memory login throttling (per server instance). */
type Attempt = { fails: number; lockedUntil: number };
const attempts: Map<string, Attempt> =
  (globalThis as { __ssLoginAttempts?: Map<string, Attempt> }).__ssLoginAttempts ??
  ((globalThis as { __ssLoginAttempts?: Map<string, Attempt> }).__ssLoginAttempts = new Map());

export function loginLocked(key: string): boolean {
  const a = attempts.get(key);
  return Boolean(a && a.lockedUntil > Date.now());
}

export function recordLoginFailure(key: string): void {
  const a = attempts.get(key) ?? { fails: 0, lockedUntil: 0 };
  a.fails += 1;
  if (a.fails >= 5) {
    a.lockedUntil = Date.now() + 10 * 60 * 1000; // 10-minute lockout
    a.fails = 0;
  }
  attempts.set(key, a);
}

export function recordLoginSuccess(key: string): void {
  attempts.delete(key);
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
