import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { db } from "@/db";
import * as s from "@/db/schema";
import { ADMIN_RESOURCES, ENTITY_TYPE, type FieldDef, type ResourceDef } from "@/lib/admin-schema";
import { AuthError, requireAdmin } from "@/lib/auth";
import { getAdminStats } from "@/lib/queries";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ resource: string }> };

const TABLES: Record<string, { table: PgTable; name: string; orderCol: string; parentCol?: string }> = {
  cases: { table: s.cases, name: "cases", orderCol: "order_index" },
  missions: { table: s.missions, name: "missions", orderCol: "order_index", parentCol: "case_id" },
  questions: { table: s.questions, name: "questions", orderCol: "order_index", parentCol: "mission_id" },
  answers: { table: s.answers, name: "answers", orderCol: "order_index", parentCol: "question_id" },
  evidence: { table: s.evidence, name: "evidence", orderCol: "id" },
  sources: { table: s.historicalSources, name: "historical_sources", orderCol: "id" },
  translations: { table: s.contentTranslations, name: "content_translations", orderCol: "id" },
  achievements: { table: s.achievements, name: "achievements", orderCol: "id" },
};

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const UPLOAD_TYPES: Record<string, string> = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp" };
const MAX_UPLOAD = 4 * 1024 * 1024;

function fail(code: string, status = 400) {
  return NextResponse.json({ error: code }, { status });
}

function toColumn(key: string): string {
  return key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

type Rows = { rows: Array<Record<string, unknown>> };

function buildValues(def: ResourceDef, raw: Record<string, unknown>, partial: boolean): { values?: Record<string, unknown>; error?: string } {
  const values: Record<string, unknown> = {};
  for (const f of def.fields) {
    const col = toColumn(f.key);
    if (!Object.prototype.hasOwnProperty.call(raw, f.key)) {
      if (!partial && f.required) return { error: `${f.key}_required` };
      continue;
    }
    const v = raw[f.key];
    if (f.type === "number") {
      if (v === "" || v === null || v === undefined) {
        if (f.nullable) values[col] = null;
        else if (f.required) return { error: `${f.key}_required` };
        continue;
      }
      const n = Number(v);
      if (!Number.isFinite(n)) return { error: `${f.key}_invalid` };
      values[col] = Math.trunc(n);
      continue;
    }
    if (f.type === "boolean") {
      values[col] = v === true || v === "true" || v === 1 || v === "1";
      continue;
    }
    const str = v === null || v === undefined ? "" : String(v).trim();
    if (str === "" && f.nullable) {
      values[col] = null;
      continue;
    }
    if (str === "" && f.required) return { error: `${f.key}_required` };
    if (f.type === "select" && f.options && str && !f.options.includes(str)) return { error: `${f.key}_invalid` };
    if (f.key === "slug" && str && !/^[a-z0-9-]+$/.test(str)) return { error: "slug_invalid" };
    values[col] = str.slice(0, 8000);
  }
  return { values };
}

async function syncTranslations(resource: string, def: ResourceDef, row: Record<string, unknown>, adminId: string): Promise<void> {
  if (!def.translations) return;
  const entityType = ENTITY_TYPE[resource];
  if (!entityType) return;
  for (const [col, tr] of Object.entries(def.translations)) {
    const value = row[col];
    if (typeof value !== "string" || !value) continue;
    await db
      .insert(s.contentTranslations)
      .values({ entityType, entityId: String(row.id), field: tr.field, lang: tr.lang, value, updatedBy: adminId })
      .onConflictDoUpdate({
        target: [s.contentTranslations.entityType, s.contentTranslations.entityId, s.contentTranslations.field, s.contentTranslations.lang],
        set: { value, updatedBy: adminId, updatedAt: new Date() },
      });
  }
}

function magicOk(ext: string, buf: Buffer): boolean {
  if (ext === ".png") return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (ext === ".jpg") return buf[0] === 0xff && buf[1] === 0xd8;
  if (ext === ".webp") return buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP";
  return false;
}

export async function GET(req: Request, { params }: Ctx) {
  try {
    const { resource } = await params;
    await ensureSeeded();
    const url = new URL(req.url);

    // Publicly readable evidence images uploaded by admins.
    if (resource === "media") {
      const file = url.searchParams.get("file") ?? "";
      if (!/^[a-zA-Z0-9._-]+$/.test(file) || file.includes("..")) return fail("invalid_file");
      const ext = path.extname(file).toLowerCase();
      const type = ext === ".png" ? "image/png" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : ext === ".webp" ? "image/webp" : null;
      if (!type) return fail("invalid_file");
      const data = await fs.readFile(path.join(UPLOAD_DIR, file)).catch(() => null);
      if (!data) return fail("not_found", 404);
      return new NextResponse(new Uint8Array(data), { headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" } });
    }

    await requireAdmin();

    if (resource === "stats") return NextResponse.json(await getAdminStats());

    const t = TABLES[resource];
    if (!t) return fail("not_found", 404);
    const result = (await db.execute(sql`SELECT * FROM ${sql.raw(t.name)} ORDER BY ${sql.raw(t.orderCol)}, id`)) as unknown as Rows;
    return NextResponse.json({ rows: result.rows });
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[admin GET]", err);
    return fail("server_error", 500);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const { resource } = await params;
    await ensureSeeded();
    const admin = await requireAdmin();

    if (resource === "upload") {
      const form = await req.formData().catch(() => null);
      const file = form?.get("file");
      if (!(file instanceof File)) return fail("file_required");
      const ext = UPLOAD_TYPES[file.type];
      if (!ext) return fail("unsupported_type");
      if (file.size > MAX_UPLOAD) return fail("file_too_large");
      const buf = Buffer.from(await file.arrayBuffer());
      if (!magicOk(ext, buf)) return fail("invalid_file");
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
      await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
      await db.insert(s.gameEvents).values({ profileId: admin.id, eventType: "admin_upload", payload: { file: name, size: file.size } });
      return NextResponse.json({ url: `/api/admin/media?file=${name}` });
    }

    const t = TABLES[resource];
    const def = ADMIN_RESOURCES[resource];
    if (!t || !def) return fail("not_found", 404);

    const body = (await req.json().catch(() => ({}))) as { values?: Record<string, unknown> };
    const raw = body.values && typeof body.values === "object" ? body.values : {};
    const built = buildValues(def, raw, false);
    if (!built.values) return fail(built.error ?? "validation");
    const values = built.values;

    // Default the order index to the end of the parent's list.
    if (t.parentCol && values.order_index === undefined) {
      const parentId = Number(values[t.parentCol]);
      if (Number.isInteger(parentId)) {
        const r = (await db.execute(
          sql`SELECT coalesce(max(order_index), 0) + 1 AS n FROM ${sql.raw(t.name)} WHERE ${sql.raw(t.parentCol)} = ${parentId}`,
        )) as unknown as { rows: Array<{ n: number }> };
        values.order_index = Number(r.rows[0]?.n ?? 1);
      }
    }

    if (resource === "translations") {
      const rows = await db
        .insert(s.contentTranslations)
        .values({
          entityType: String(values.entity_type),
          entityId: String(values.entity_id),
          field: String(values.field),
          lang: String(values.lang),
          value: String(values.value),
          updatedBy: admin.id,
        })
        .onConflictDoUpdate({
          target: [s.contentTranslations.entityType, s.contentTranslations.entityId, s.contentTranslations.field, s.contentTranslations.lang],
          set: { value: String(values.value), updatedBy: admin.id, updatedAt: new Date() },
        })
        .returning();
      return NextResponse.json({ row: rows[0] });
    }

    const inserted = (await db.insert(t.table).values(values as never).returning()) as unknown as Array<Record<string, unknown>>;
    const row = inserted[0];
    if (!row) return fail("create_failed", 500);
    await syncTranslations(resource, def, row, admin.id);
    if (resource === "missions") {
      await db
        .insert(s.puzzles)
        .values({ missionId: Number(row.id), puzzleType: String(row.puzzle_type ?? "quiz"), config: { scene: null } })
        .onConflictDoNothing();
    }
    await db.insert(s.gameEvents).values({ profileId: admin.id, eventType: "admin_create", payload: { resource, id: row.id } });
    return NextResponse.json({ row });
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[admin POST]", err);
    const message = err instanceof Error ? err.message : "server_error";
    return fail(message.includes("duplicate") || message.includes("unique") ? "duplicate" : "server_error", message.includes("duplicate") ? 409 : 500);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { resource } = await params;
    await ensureSeeded();
    const admin = await requireAdmin();
    const t = TABLES[resource];
    const def = ADMIN_RESOURCES[resource];
    if (!t || !def) return fail("not_found", 404);

    const body = (await req.json().catch(() => ({}))) as { id?: unknown; values?: Record<string, unknown> };
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) return fail("id_required");
    const raw = body.values && typeof body.values === "object" ? body.values : {};
    const built = buildValues(def, raw, true);
    if (!built.values) return fail(built.error ?? "validation");
    if (Object.keys(built.values).length === 0) return fail("nothing_to_update");

    if (resource === "translations") {
      built.values.updated_by = admin.id;
      built.values.updated_at = new Date();
    }
    const updated = (await db
      .update(t.table)
      .set(built.values as never)
      .where(sql`id = ${id}`)
      .returning()) as unknown as Array<Record<string, unknown>>;
    const row = updated[0];
    if (!row) return fail("not_found", 404);
    await syncTranslations(resource, def, row, admin.id);
    await db.insert(s.gameEvents).values({ profileId: admin.id, eventType: "admin_update", payload: { resource, id } });
    return NextResponse.json({ row });
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[admin PATCH]", err);
    const message = err instanceof Error ? err.message : "server_error";
    return fail(message.includes("duplicate") || message.includes("unique") ? "duplicate" : "server_error", message.includes("duplicate") ? 409 : 500);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const { resource } = await params;
    await ensureSeeded();
    const admin = await requireAdmin();
    const t = TABLES[resource];
    if (!t) return fail("not_found", 404);
    const id = Number(new URL(req.url).searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) return fail("id_required");
    await db.execute(sql`DELETE FROM ${sql.raw(t.name)} WHERE id = ${id}`);
    await db.insert(s.gameEvents).values({ profileId: admin.id, eventType: "admin_delete", payload: { resource, id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[admin DELETE]", err);
    return fail("server_error", 500);
  }
}
