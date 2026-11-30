import { json, parseBody, rateLimited } from "@/lib/api";
import { checkLeader } from "@/lib/auth";
import { publishCampSchema } from "@/lib/providers/schemas";
import { store } from "@/lib/store/store";

export async function POST(req: Request) {
  if (rateLimited(req, "publish", 60)) return json({ error: "Too many requests, please wait a minute." }, 429);
  const body = await parseBody(req, publishCampSchema);
  if (!body.ok) return body.res;
  const { dindiNumber, pin, ...rest } = body.data;

  const auth = checkLeader(req, dindiNumber, pin);
  if (!auth.ok) return auth.res;
  if (!rest.landmark.en.trim() && !rest.landmark.mr.trim() && !rest.landmark.kn.trim() && !rest.landmark.hi.trim()) {
    return json({ error: "A landmark is required before publishing." }, 400);
  }

  const update = store.publishCamp({ ...rest, dindiNumber, confirmedBy: auth.dindi.leaderName });
  return json({ update });
}
