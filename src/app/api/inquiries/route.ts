import { randomUUID } from "node:crypto";
import { CHECKLIST, checklistByIds } from "@/lib/checklist";
import { sql } from "@/lib/db";
import {
  calculateWaTax,
  clampIncome,
  clampShare,
  filingLabel,
  formatPercent,
  formatUsd,
  type FilingStatus,
} from "@/lib/tax";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

type Body = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  company?: unknown;
  website?: unknown;
  householdIncome?: unknown;
  waSourceShare?: unknown;
  filingStatus?: unknown;
  checklistIds?: unknown;
};

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

function asString(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export async function POST(request: Request) {
  if (rateLimited(clientKey(request))) {
    return Response.json(
      { error: "Too many requests. Please call 425-497-1040 or email Rick directly." },
      { status: 429 },
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "The request could not be read." }, { status: 400 });
  }

  if (asString(body.website, 80) !== "") {
    return Response.json({ ok: true });
  }

  const name = asString(body.name, 120);
  const email = asString(body.email, 160).toLowerCase();
  const phone = asString(body.phone, 40);
  const company = asString(body.company, 160);
  const filingStatus: FilingStatus = body.filingStatus === "single" ? "single" : "household";
  const householdIncome = clampIncome(Number(body.householdIncome));
  const waSourceShare = clampShare(Number(body.waSourceShare));
  const rawIds = Array.isArray(body.checklistIds) ? body.checklistIds : [];
  const allowed = new Set(CHECKLIST.map((item) => item.id));
  const checklistIds = rawIds
    .filter((id): id is string => typeof id === "string" && allowed.has(id))
    .slice(0, CHECKLIST.length);

  if (name.length < 2) {
    return Response.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!validEmail(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const estimate = calculateWaTax({ householdIncome, waSourceShare, filingStatus });
  const checked = checklistByIds(checklistIds);
  const summary = [
    "2027 Golden-Year session request",
    `Filing status: ${filingLabel(filingStatus)}`,
    `Household income: ${formatUsd(estimate.householdIncome)}`,
    `WA-source share: ${formatPercent(estimate.waSourceShare)}`,
    `WA-source income: ${formatUsd(estimate.waSourceIncome)}`,
    `Illustrative deduction: ${formatUsd(estimate.deduction)}`,
    `Income above the deduction: ${formatUsd(estimate.taxableIncome)}`,
    `Illustrative 2028 WA tax: ${formatUsd(estimate.annualTax)}`,
    `Illustrative 5-year WA exposure: ${formatUsd(estimate.fiveYearTax)}`,
    checked.length
      ? `2027 focus: ${checked.map((item) => item.title).join("; ")}`
      : "2027 focus: none selected",
    "Illustrative estimates only — not formal tax or legal advice.",
  ].join("\n");

  try {
    await sql(
      `insert into inquiries (
        id, name, email, phone, company, household_income, wa_source_share, filing_status,
        wa_source_income, deduction, taxable_income, annual_tax, five_year_tax, checklist_ids, summary
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
      )`,
      [
        randomUUID(),
        name,
        email,
        phone || null,
        company || null,
        estimate.householdIncome,
        estimate.waSourceShare,
        filingStatus,
        estimate.waSourceIncome,
        estimate.deduction,
        estimate.taxableIncome,
        estimate.annualTax,
        estimate.fiveYearTax,
        checklistIds,
        summary,
      ],
    );
  } catch {
    return Response.json(
      { error: "We could not save the request. Please email Rick or call 425-497-1040." },
      { status: 500 },
    );
  }

  return Response.json({
    ok: true,
    message: "Received. Rick’s office has your session request.",
  });
}
