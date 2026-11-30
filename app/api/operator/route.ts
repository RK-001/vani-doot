import { connection } from "next/server";
import { z } from "zod";
import { json, parseBody, resetLimits } from "@/lib/api";
import { pickL10n } from "@/lib/domain/types";
import { store } from "@/lib/store/store";

// Demo-only controls. Protect or remove before any public deployment.
export async function GET() {
  await connection();
  const now = store.now();
  return json({
    now,
    settings: store.settings(),
    dindis: store.dindis(),
    camp: store.campUpdates().map((u) => ({ id: u.id, dindi: u.dindiNumber, landmark: pickL10n(u.landmark, "en"), by: u.confirmedBy, at: u.confirmedAt, expiresAt: u.expiresAt, superseded: Boolean(u.supersededBy) })),
    toilet: store.toiletReports().map((r) => ({ id: r.id, area: r.haltAreaId, location: pickL10n(r.location, "en"), by: r.reportedBy, at: r.confirmedAt, expiresAt: r.expiresAt, superseded: Boolean(r.supersededBy) })),
    logs: store.logs(),
  });
}

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("reset") }),
  z.object({ action: z.literal("clock"), minutes: z.number().min(0).max(600) }),
  z.object({ action: z.literal("llmFailure"), on: z.boolean() }),
]);

export async function POST(req: Request) {
  const body = await parseBody(req, schema);
  if (!body.ok) return body.res;
  const a = body.data;
  if (a.action === "reset") {
    store.reset();
    resetLimits();
  } else if (a.action === "clock") store.setClockOffsetMinutes(a.minutes);
  else store.setSimulateLlmFailure(a.on);
  return json({ ok: true });
}
