const BASE = "https://api.sarvam.ai";

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly code: "no_key" | "quota" | "rate_limit" | "failed",
  ) {
    super(message);
  }
}

export function hasSarvamKey(): boolean {
  return Boolean(process.env.SARVAM_API_KEY);
}

function key(): string {
  const k = process.env.SARVAM_API_KEY;
  if (!k) throw new ProviderError("SARVAM_API_KEY is not set", "no_key");
  return k;
}

async function call(path: string, body: unknown): Promise<Response> {
  const k = key();
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    // The chat endpoint documents Bearer auth; the speech endpoints use api-subscription-key. Both accept the same key.
    headers: { "Content-Type": "application/json", "api-subscription-key": k, Authorization: `Bearer ${k}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  });
  if (res.status === 402) throw new ProviderError("Sarvam credit exhausted", "quota");
  if (res.status === 429) throw new ProviderError("Sarvam rate limit", "rate_limit");
  if (!res.ok) throw new ProviderError(`Sarvam error ${res.status}: ${(await res.text()).slice(0, 200)}`, "failed");
  return res;
}

/** Returns the first JSON object found in a model reply (models sometimes wrap it in prose or fences). */
export function parseJsonObject(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new ProviderError("Model reply had no JSON", "failed");
  return JSON.parse(text.slice(start, end + 1));
}

export async function chatJson(system: string, user: string, maxTokens = 1500): Promise<unknown> {
  const res = await call("/v1/chat/completions", {
    model: process.env.SARVAM_LLM_MODEL || "sarvam-105b-conversations",
    temperature: 0.1,
    max_tokens: maxTokens,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new ProviderError("Empty model reply", "failed");
  try {
    return parseJsonObject(content);
  } catch {
    throw new ProviderError("Model reply was not valid JSON", "failed");
  }
}

export async function synthesize(text: string, languageCode: string): Promise<string> {
  const res = await call("/text-to-speech", {
    text,
    language_code: languageCode,
    model: process.env.SARVAM_TTS_MODEL || "bulbul:v3",
    speaker: process.env.SARVAM_TTS_SPEAKER || "ritu",
    pace: 0.95,
  });
  const data = (await res.json()) as { audios?: string[] };
  const audio = data.audios?.[0];
  if (!audio) throw new ProviderError("Empty TTS reply", "failed");
  return audio;
}
