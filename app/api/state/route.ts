import { connection } from "next/server";
import { json } from "@/lib/api";
import { hasSarvamKey } from "@/lib/providers/sarvam";
import { store } from "@/lib/store/store";

export async function GET() {
  // Opt out of build-time prerendering: this reads live in-memory state.
  await connection();
  const now = store.now();
  return json({
    dindis: store.dindis().map((d) => ({ number: d.number, name: d.name })),
    haltAreas: store.haltAreas(),
    activeToiletReports: store
      .toiletReports()
      .filter((r) => !r.supersededBy && now < r.expiresAt)
      .map((r) => ({ id: r.id, haltAreaId: r.haltAreaId, location: r.location, reportedBy: r.reportedBy })),
    aiConfigured: hasSarvamKey(),
  });
}
