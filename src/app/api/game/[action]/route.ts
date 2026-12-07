import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { completeSession, loadMissionForPlayer, requestHint, submitAttempt, type AttemptPayload } from "@/lib/game";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ action: string }> };

function fail(code: string, status = 400) {
  return NextResponse.json({ error: code }, { status });
}

async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const v = await req.json();
    return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function GET(req: Request, { params }: Ctx) {
  try {
    const { action } = await params;
    await ensureSeeded();
    const user = await requireUser();
    if (action === "load") {
      const slug = new URL(req.url).searchParams.get("slug") ?? "";
      const result = await loadMissionForPlayer(slug, user.id);
      if ("error" in result) return fail(result.error, result.error === "locked" ? 403 : 404);
      return NextResponse.json(result);
    }
    return fail("not_found", 404);
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[game GET]", err);
    return fail("server_error", 500);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const { action } = await params;
    await ensureSeeded();
    const user = await requireUser();
    const body = await readJson(req);
    const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
    const questionId = Number(body.questionId);
    if (!sessionId) return fail("session_required");

    if (action === "attempt") {
      if (!Number.isInteger(questionId) || questionId <= 0) return fail("question_required");
      const payload: AttemptPayload = {};
      if (Array.isArray(body.optionIds)) payload.optionIds = body.optionIds.map(Number).slice(0, 50);
      if (body.pairs && typeof body.pairs === "object") {
        payload.pairs = Object.fromEntries(
          Object.entries(body.pairs as Record<string, unknown>)
            .slice(0, 50)
            .map(([k, v]) => [k.slice(0, 60), Number(v)]),
        );
      }
      if (Array.isArray(body.order)) payload.order = body.order.map(Number).slice(0, 50);
      if (typeof body.hotspotId === "string") payload.hotspotId = body.hotspotId.slice(0, 60);
      const result = await submitAttempt(user.id, sessionId, questionId, payload);
      if ("error" in result) return fail(result.error, result.error === "session_not_found" ? 404 : 400);
      return NextResponse.json(result);
    }

    if (action === "hint") {
      if (!Number.isInteger(questionId) || questionId <= 0) return fail("question_required");
      const result = await requestHint(user.id, sessionId, questionId);
      if ("error" in result) return fail(result.error, result.error === "no_hint" ? 404 : 400);
      return NextResponse.json(result);
    }

    if (action === "complete") {
      const result = await completeSession(user.id, sessionId);
      if ("error" in result) return fail(result.error, result.error === "incomplete" ? 409 : 400);
      return NextResponse.json(result);
    }

    return fail("not_found", 404);
  } catch (err) {
    if (err instanceof AuthError) return fail("unauthorized", err.status);
    console.error("[game POST]", err);
    return fail("server_error", 500);
  }
}
