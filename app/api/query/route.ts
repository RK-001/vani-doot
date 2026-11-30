import { z } from "zod";
import { allowSpeech, json, parseBody, rateLimited } from "@/lib/api";
import { resolveQuery } from "@/lib/domain/query";
import { understandQuery } from "@/lib/providers/extract";
import { langSchema, textSchema } from "@/lib/providers/schemas";
import { store } from "@/lib/store/store";

const schema = z.object({ text: textSchema, lang: langSchema, haltAreaId: z.string().max(40) });

export async function POST(req: Request) {
  if (rateLimited(req, "query")) return json({ error: "Too many requests, please wait a minute." }, 429);
  const body = await parseBody(req, schema);
  if (!body.ok) return body.res;
  const { text, lang, haltAreaId } = body.data;

  const { intent, source } = await understandQuery(text);
  const result = resolveQuery({
    intent,
    text,
    lang,
    haltAreaId,
    now: store.now(),
    dindis: store.dindis(),
    haltAreas: store.haltAreas(),
    campUpdates: store.campUpdates(),
    toiletReports: store.toiletReports(),
  });
  store.addLog(result.kind, text, result.status);
  allowSpeech(result.spoken, lang);
  return json({ ...result, lang, understoodBy: source });
}
