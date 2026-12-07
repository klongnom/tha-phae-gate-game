import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, withRls } from "@/db";
import * as s from "@/db/schema";
import {
  AuthError,
  checkRateLimit,
  createSession,
  destroyCurrentSession,
  getCurrentUser,
  hashPassword,
  requireUser,
  setSessionCookie,
  toPublicProfile,
  validateDisplayName,
  validateEmail,
  validatePassword,
  verifyPassword,
} from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ action: string }> };

const GUEST_DOMAIN = "@guest.local";

function fail(code: string, status = 400) {
  return NextResponse.json({ error: code }, { status });
}

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const v = await req.json();
    return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { action } = await params;
    await ensureSeeded();

    if (action === "me") {
      const user = await getCurrentUser();
      return NextResponse.json({ user: user ? toPublicProfile(user) : null });
    }

    if (action === "export") {
      const user = await requireUser();
      const [progress, badges, certs] = await Promise.all([
        db.select().from(s.playerProgress).where(eq(s.playerProgress.profileId, user.id)),
        db
          .select({ code: s.achievements.code, unlockedAt: s.playerAchievements.unlockedAt })
          .from(s.playerAchievements)
          .innerJoin(s.achievements, eq(s.achievements.id, s.playerAchievements.achievementId))
          .where(eq(s.playerAchievements.profileId, user.id)),
        db.select().from(s.certificates).where(eq(s.certificates.profileId, user.id)),
      ]);
      return new NextResponse(
        JSON.stringify({ exportedAt: new Date().toISOString(), profile: toPublicProfile(user), progress, badges, certificates: certs }, null, 2),
        { headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="lost-history-data.json"' } },
      );
    }

    return fail("not_found", 404);
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[auth GET]", err);
    return fail("server_error", 500);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const { action } = await params;
    await ensureSeeded();
    const body = await readJson(req);
    const ua = req.headers.get("user-agent") ?? undefined;

    if (action === "register") {
      const email = validateEmail(body.email);
      const password = validatePassword(body.password);
      const name = validateDisplayName(body.displayName);
      if (!email || !password || !name) return fail("validation");
      const lang = body.lang === "en" ? "en" : "th";
      const current = await getCurrentUser();

      // A guest account is upgraded in place so that progress is kept.
      if (current && current.email.endsWith(GUEST_DOMAIN)) {
        const [dup] = await db.select().from(s.profiles).where(eq(s.profiles.email, email));
        if (dup) return fail("exists", 409);
        const [updated] = await db
          .update(s.profiles)
          .set({ email, displayName: name, passwordHash: hashPassword(password), preferredLang: lang, updatedAt: new Date() })
          .where(eq(s.profiles.id, current.id))
          .returning();
        await db.insert(s.gameEvents).values({ profileId: current.id, eventType: "auth_register", payload: { upgradedFromGuest: true } });
        return NextResponse.json({ user: toPublicProfile(updated) });
      }

      const [existing] = await db.select().from(s.profiles).where(eq(s.profiles.email, email));
      if (existing) return fail("exists", 409);
      const [created] = await db
        .insert(s.profiles)
        .values({ email, displayName: name, passwordHash: hashPassword(password), role: "player", preferredLang: lang })
        .returning();
      const { token, expiresAt } = await createSession(created.id, ua);
      await setSessionCookie(token, expiresAt);
      await db.insert(s.gameEvents).values({ profileId: created.id, eventType: "auth_register", payload: {} });
      return NextResponse.json({ user: toPublicProfile(created) });
    }

    if (action === "login") {
      if (!checkRateLimit(`login:${clientIp(req)}`, 12, 60_000)) return fail("rate", 429);
      const email = validateEmail(body.email);
      const password = typeof body.password === "string" ? body.password : "";
      if (!email || !password) return fail("invalid", 401);
      const [profile] = await db.select().from(s.profiles).where(eq(s.profiles.email, email));
      if (!profile || profile.email.endsWith(GUEST_DOMAIN) || !verifyPassword(password, profile.passwordHash)) return fail("invalid", 401);
      await destroyCurrentSession();
      const { token, expiresAt } = await createSession(profile.id, ua);
      await setSessionCookie(token, expiresAt);
      await db.insert(s.gameEvents).values({ profileId: profile.id, eventType: "auth_login", payload: {} });
      return NextResponse.json({ user: toPublicProfile(profile) });
    }

    if (action === "guest") {
      const current = await getCurrentUser();
      if (current) return NextResponse.json({ user: toPublicProfile(current) });
      const lang = body.lang === "en" ? "en" : "th";
      const [created] = await db
        .insert(s.profiles)
        .values({
          email: `guest-${crypto.randomUUID()}${GUEST_DOMAIN}`,
          displayName: lang === "en" ? "Guest" : "ผู้เยี่ยมชม",
          passwordHash: hashPassword(crypto.randomUUID()),
          role: "player",
          preferredLang: lang,
        })
        .returning();
      const { token, expiresAt } = await createSession(created.id, ua);
      await setSessionCookie(token, expiresAt);
      await db.insert(s.gameEvents).values({ profileId: created.id, eventType: "auth_guest", payload: {} });
      return NextResponse.json({ user: toPublicProfile(created) });
    }

    if (action === "logout") {
      await destroyCurrentSession();
      return NextResponse.json({ ok: true });
    }

    return fail("not_found", 404);
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[auth POST]", err);
    return fail("server_error", 500);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { action } = await params;
    await ensureSeeded();
    if (action !== "profile") return fail("not_found", 404);
    const user = await requireUser();
    const body = await readJson(req);
    const updates: Partial<typeof s.profiles.$inferInsert> = {};

    if (body.displayName !== undefined) {
      const name = validateDisplayName(body.displayName);
      if (!name) return fail("validation");
      updates.displayName = name;
    }
    if (body.preferredLang === "th" || body.preferredLang === "en") updates.preferredLang = body.preferredLang;
    if (body.newPassword !== undefined && body.newPassword !== "") {
      const newPassword = validatePassword(body.newPassword);
      if (!newPassword) return fail("validation");
      if (typeof body.currentPassword !== "string" || !verifyPassword(body.currentPassword, user.passwordHash)) return fail("invalid_password", 403);
      updates.passwordHash = hashPassword(newPassword);
    }
    if (Object.keys(updates).length === 0) return NextResponse.json({ user: toPublicProfile(user) });

    // Runs as the non-superuser app_user role so the RLS policy is enforced.
    const rows = await withRls(user.id, user.role === "admin" ? "admin" : "player", (tx) =>
      tx
        .update(s.profiles)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(s.profiles.id, user.id))
        .returning(),
    );
    if (!rows[0]) return fail("forbidden", 403);
    await db.insert(s.gameEvents).values({ profileId: user.id, eventType: "profile_update", payload: { fields: Object.keys(updates) } });
    return NextResponse.json({ user: toPublicProfile(rows[0]) });
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[auth PATCH]", err);
    return fail("server_error", 500);
  }
}
