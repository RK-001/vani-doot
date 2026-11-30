import { json, parseBody, rateLimited } from "@/lib/api";
import { publishToiletSchema } from "@/lib/providers/schemas";
import { store } from "@/lib/store/store";

export async function POST(req: Request) {
  if (rateLimited(req, "publish", 60)) return json({ error: "Too many requests, please wait a minute." }, 429);
  const body = await parseBody(req, publishToiletSchema);
  if (!body.ok) return body.res;
  if (!store.haltArea(body.data.haltAreaId)) return json({ error: "Unknown halt area." }, 400);
  const l = body.data.location;
  if (!l.en.trim() && !l.mr.trim() && !l.kn.trim() && !l.hi.trim()) {
    return json({ error: "A location is required before publishing." }, 400);
  }
  return json({ report: store.publishToilet(body.data) });
}
