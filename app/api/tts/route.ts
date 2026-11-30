import { createHash } from "node:crypto";
import { z } from "zod";
import { isSpeechAllowed, json, parseBody, rateLimited } from "@/lib/api";
import { MAX_TTS_LENGTH } from "@/lib/domain/config";
import { SARVAM_LANG_CODES } from "@/lib/domain/types";
import { hasSarvamKey, ProviderError, synthesize } from "@/lib/providers/sarvam";
import { langSchema } from "@/lib/providers/schemas";

const schema = z.object({ text: z.string().trim().min(1).max(MAX_TTS_LENGTH), lang: langSchema });
const cache = new Map<string, string>();
const CACHE_LIMIT = 200;

export async function POST(req: Request) {
  const body = await parseBody(req, schema);
  if (!body.ok) return body.res;
  const { text, lang } = body.data;
  if (!isSpeechAllowed(text, lang)) return json({ audio: null, reason: "not_allowed" }, 403);

  const key = createHash("sha256").update(`${lang}|${text}`).digest("hex");
  const cached = cache.get(key);
  if (cached) return json({ audio: cached, source: "cache" });

  if (!hasSarvamKey()) return json({ audio: null, reason: "no_key" });
  if (rateLimited(req, "tts", 20)) return json({ audio: null, reason: "rate_limit" });

  try {
    const audio = await synthesize(text, SARVAM_LANG_CODES[lang]);
    if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
    cache.set(key, audio);
    return json({ audio, source: "sarvam" });
  } catch (e) {
    return json({ audio: null, reason: e instanceof ProviderError ? e.code : "failed" });
  }
}
