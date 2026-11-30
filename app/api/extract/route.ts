import { z } from "zod";
import { json, parseBody, rateLimited } from "@/lib/api";
import { checkLeader } from "@/lib/auth";
import { extractCamp, extractToilet } from "@/lib/providers/extract";
import { textSchema } from "@/lib/providers/schemas";

const schema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("camp"), text: textSchema, dindiNumber: z.number().int(), pin: z.string().max(10) }),
  z.object({ role: z.literal("toilet"), text: textSchema }),
]);

export async function POST(req: Request) {
  if (rateLimited(req, "extract")) return json({ error: "Too many requests, please wait a minute." }, 429);
  const body = await parseBody(req, schema);
  if (!body.ok) return body.res;
  const input = body.data;

  if (input.role === "camp") {
    const auth = checkLeader(req, input.dindiNumber, input.pin);
    if (!auth.ok) return auth.res;
    const result = await extractCamp(input.text);
    const mismatch =
      result.data.dindiNumber != null && result.data.dindiNumber !== input.dindiNumber ? result.data.dindiNumber : null;
    return json({ ...result, mismatchedDindi: mismatch });
  }

  return json(await extractToilet(input.text));
}
