import { NextRequest, NextResponse } from "next/server";
import { sql } from "@vercel/postgres";
import { dreamFindersGate } from "@/lib/dreamFinders2027";
import { requireAdmin } from "@/lib/adminAuth";

/**
 * Activity log for Sarah's version of the Dream Finders 2027 presentation (Chad, Dec 3 2026).
 * The page sends slide views, opened tools, every number changed, resets and Excel downloads,
 * so DIG can see which numbers she tried while planning her budget.
 *
 *   POST  from the presentation. Only a viewer signed in to /dreamfinders-2027 can write:
 *         the gate's cookie is scoped to that path, so this route sees it.
 *   GET   admin only (x-admin-key). ?format=csv for a spreadsheet.
 *
 * No names, emails or IP addresses are stored: a random session id, a random browser id,
 * the user agent and the events.
 */
export const dynamic = "force-dynamic";

const TYPES = new Set(["start", "view", "edit", "open", "reset", "export"]);
const MAX_BODY = 64_000;
const MAX_EVENTS = 100;

let ready: Promise<unknown> | null = null;
function ensureTable() {
  ready ??= sql`
    CREATE TABLE IF NOT EXISTS dreamfinders_2027_activity (
      id BIGSERIAL PRIMARY KEY,
      received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      at TIMESTAMPTZ NOT NULL,
      session TEXT NOT NULL,
      visitor TEXT,
      type TEXT NOT NULL,
      slide TEXT,
      key TEXT,
      value DOUBLE PRECISION,
      base DOUBLE PRECISION,
      detail JSONB,
      user_agent TEXT
    )`.catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

const str = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 ? v.slice(0, max) : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export async function POST(req: NextRequest) {
  if (!dreamFindersGate.isSignedIn(req)) return new NextResponse(null, { status: 404 });

  const text = await req.text();
  if (text.length > MAX_BODY) return new NextResponse(null, { status: 413 });
  let body: { session?: unknown; visitor?: unknown; events?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const session = str(body.session, 64);
  if (!session || !Array.isArray(body.events)) return new NextResponse(null, { status: 400 });

  const now = Date.now();
  const rows = body.events.slice(0, MAX_EVENTS).flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const e = raw as Record<string, unknown>;
    const type = str(e.type, 20);
    const at = Date.parse(String(e.at));
    // Drop unknown types and clocks more than a day off
    if (!type || !TYPES.has(type) || !Number.isFinite(at) || Math.abs(at - now) > 86_400_000) return [];
    const detail: Record<string, string | number> = {};
    for (const k of ["how", "view", "changed", "w", "h"]) {
      const v = e[k];
      if (typeof v === "number" && Number.isFinite(v)) detail[k] = v;
      else if (typeof v === "string") detail[k] = v.slice(0, 40);
    }
    return [{ at: new Date(at).toISOString(), type, slide: str(e.slide, 40), key: str(e.key, 20), value: num(e.value), base: num(e.base), detail }];
  });
  if (!rows.length) return new NextResponse(null, { status: 204 });

  try {
    await ensureTable();
    await sql`
      INSERT INTO dreamfinders_2027_activity (at, session, visitor, type, slide, key, value, base, detail, user_agent)
      SELECT e.at, ${session}, ${str(body.visitor, 64)}, e.type, e.slide, e.key, e.value, e.base, e.detail, ${str(req.headers.get("user-agent"), 300)}
      FROM jsonb_to_recordset(${JSON.stringify(rows)}::jsonb)
        AS e(at timestamptz, type text, slide text, key text, value double precision, base double precision, detail jsonb)`;
  } catch (err) {
    console.error("dreamfinders-2027 log", err);
    return new NextResponse(null, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}

type Row = Record<string, unknown>;
const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  await ensureTable();
  const { rows } = await sql<Row>`
    SELECT at, session, visitor, type, slide, key, value, base, detail, user_agent, received_at
    FROM dreamfinders_2027_activity ORDER BY at, id`;
  if (req.nextUrl.searchParams.get("format") === "csv") {
    const cols = ["at", "session", "visitor", "type", "slide", "key", "value", "base", "detail", "user_agent", "received_at"];
    const body = [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n");
    return new NextResponse(body, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store", "Content-Disposition": 'attachment; filename="dreamfinders-2027-activity.csv"' },
    });
  }
  return NextResponse.json({ count: rows.length, rows }, { headers: { "Cache-Control": "no-store" } });
}
