import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<{ ok: true; data: T } | { ok: false; res: Response }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { ok: false, res: json({ error: "Invalid JSON" }, 400) };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, res: json({ error: "Invalid input", details: parsed.error.issues.map((i) => i.message).slice(0, 5) }, 400) };
  }
  return { ok: true, data: parsed.data };
}

// Kept on globalThis so every route shares one copy, including across dev hot reloads.
const g = globalThis as unknown as { __vaniHits?: Map<string, number[]>; __vaniSpoken?: Map<string, number> };
const hits = (g.__vaniHits ??= new Map<string, number[]>());
const WINDOW_MS = 60000;

/** Clears rate limits and PIN lockouts (demo reset), so a smoke test run never locks out the live demo. */
export function resetLimits(): void {
  hits.clear();
}

function bucketKey(req: Request, bucket: string): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return `${bucket}:${ip}`;
}

function recent(key: string, now: number): number[] {
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.set(key, list);
  return list;
}

/** Small in-memory limiter: max `limit` calls per minute per client and bucket. Counts every call. */
export function rateLimited(req: Request, bucket: string, limit = 30): boolean {
  const now = Date.now();
  const list = recent(bucketKey(req, bucket), now);
  if (list.length >= limit) return true;
  list.push(now);
  return false;
}

const PIN_FAILURE_LIMIT = 10;

/** True after too many wrong leader PINs in the last minute. Correct PINs are never counted. */
export function pinLocked(req: Request): boolean {
  return recent(bucketKey(req, "pin-fail"), Date.now()).length >= PIN_FAILURE_LIMIT;
}

export function recordPinFailure(req: Request): void {
  const now = Date.now();
  recent(bucketKey(req, "pin-fail"), now).push(now);
}

// ---- Speech allowlist: /api/tts only voices answers this server produced, so it cannot be used as a free TTS proxy. ----

const spoken = (g.__vaniSpoken ??= new Map<string, number>());
const SPOKEN_TTL_MS = 6 * 60 * 60 * 1000;
const SPOKEN_LIMIT = 500;

const spokenKey = (text: string, lang: string) => createHash("sha256").update(`${lang}|${text.trim()}`).digest("hex");

export function allowSpeech(text: string, lang: string): void {
  const k = spokenKey(text, lang);
  spoken.delete(k);
  spoken.set(k, Date.now() + SPOKEN_TTL_MS);
  if (spoken.size > SPOKEN_LIMIT) spoken.delete(spoken.keys().next().value as string);
}

export function isSpeechAllowed(text: string, lang: string): boolean {
  const until = spoken.get(spokenKey(text, lang));
  return until !== undefined && until > Date.now();
}
