import crypto from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import type { Lang } from "@/lib/format";

export const SESSION_COOKIE = "lh_session";
export const LANG_COOKIE = "lh_lang";
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export type Profile = typeof s.profiles.$inferSelect;
export type PublicProfile = Omit<Profile, "passwordHash">;

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

function secret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) return configured;
  // Deterministic fallback so sessions survive restarts when SESSION_SECRET is unset.
  return crypto
    .createHash("sha256")
    .update(`lost-history:${process.env.DATABASE_URL ?? "dev"}`)
    .digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const derived = crypto.scryptSync(password, parts[1], 64);
  const expected = Buffer.from(parts[2], "hex");
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function sign(id: string): string {
  return crypto.createHmac("sha256", secret()).update(id).digest("hex");
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function createSession(profileId: string, userAgent?: string): Promise<{ token: string; expiresAt: Date }> {
  const id = crypto.randomUUID();
  const token = `${id}.${sign(id)}`;
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(s.authSessions).values({
    id,
    profileId,
    tokenHash: sha256(token),
    expiresAt,
    userAgent: userAgent ?? null,
  });
  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Opt-in: set COOKIE_SECURE=true when the site is served over HTTPS.
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroyCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const id = token.split(".")[0];
    if (id) await db.delete(s.authSessions).where(eq(s.authSessions.id, id));
  }
  store.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<Profile | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [id, sig] = token.split(".");
  if (!id || !sig) return null;
  const expected = sign(id);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const rows = await db
    .select({ profile: s.profiles })
    .from(s.authSessions)
    .innerJoin(s.profiles, eq(s.profiles.id, s.authSessions.profileId))
    .where(and(eq(s.authSessions.id, id), gt(s.authSessions.expiresAt, new Date())))
    .limit(1);
  return rows[0]?.profile ?? null;
});

export async function requireUser(): Promise<Profile> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("กรุณาเข้าสู่ระบบ / Please sign in", 401);
  return user;
}

export async function requireAdmin(): Promise<Profile> {
  const user = await requireUser();
  if (user.role !== "admin") throw new AuthError("ต้องมีสิทธิ์ผู้ดูแลระบบ / Admin access required", 403);
  return user;
}

export function toPublicProfile(p: Profile): PublicProfile {
  const { passwordHash: _ignored, ...rest } = p;
  void _ignored;
  return rest;
}

export async function getLang(): Promise<Lang> {
  const store = await cookies();
  const cookie = store.get(LANG_COOKIE)?.value;
  if (cookie === "th" || cookie === "en") return cookie;
  const user = await getCurrentUser();
  return user?.preferredLang === "en" ? "en" : "th";
}

// Simple in-memory limiter (per process) for login attempts.
const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, max = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}

// --- Validation helpers ------------------------------------------------------
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: unknown): string | null {
  if (typeof email !== "string") return null;
  const v = email.trim().toLowerCase();
  if (v.length < 5 || v.length > 120 || !EMAIL_RE.test(v)) return null;
  return v;
}

export function validatePassword(password: unknown): string | null {
  if (typeof password !== "string") return null;
  if (password.length < 8 || password.length > 128) return null;
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return null;
  return password;
}

export function validateDisplayName(name: unknown): string | null {
  if (typeof name !== "string") return null;
  const v = name.trim().replace(/\s+/g, " ");
  if (v.length < 2 || v.length > 40) return null;
  return v;
}
