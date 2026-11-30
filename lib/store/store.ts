import { randomUUID } from "node:crypto";
import { DINDIS, HALT_AREAS } from "@/data/seed";
import { EXPIRY_MS } from "@/lib/domain/config";
import { emptyL10n, type CampUpdate, type Dindi, type HaltArea, type LookupLog, type ToiletReport } from "@/lib/domain/types";

interface State {
  campUpdates: CampUpdate[];
  toiletReports: ToiletReport[];
  logs: LookupLog[];
  clockOffsetMs: number;
  simulateLlmFailure: boolean;
}

function seedState(): State {
  const now = Date.now();
  const mins = (m: number) => now - m * 60000;
  return {
    clockOffsetMs: 0,
    simulateLlmFailure: false,
    logs: [],
    campUpdates: [
      {
        id: randomUUID(),
        dindiNumber: 12,
        rawText: "Dindi 12 is at the Maruti temple behind the school, near the water tank.",
        landmark: {
          mr: "शाळेमागील मारुती मंदिर",
          kn: "ಶಾಲೆಯ ಹಿಂಭಾಗದ ಮಾರುತಿ ದೇವಸ್ಥಾನ",
          hi: "स्कूल के पीछे मारुति मंदिर",
          en: "Maruti temple behind the school",
        },
        directions: {
          mr: "पाण्याच्या टाकीजवळ.",
          kn: "ನೀರಿನ ಟ್ಯಾಂಕ್ ಬಳಿ.",
          hi: "पानी की टंकी के पास।",
          en: "Near the water tank.",
        },
        timing: emptyL10n(""),
        confirmedBy: "Sanjay Kulkarni",
        confirmedAt: mins(10),
        expiresAt: mins(10) + EXPIRY_MS,
      },
    ],
    toiletReports: [
      {
        id: randomUUID(),
        haltAreaId: "wakhari",
        rawText: "Toilets near the bus stand are clean, water is available, doors have latches.",
        location: {
          mr: "बसस्थानकाजवळील शौचालय",
          kn: "ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿಯ ಶೌಚಾಲಯ",
          hi: "बस स्टैंड के पास शौचालय",
          en: "Toilets near the bus stand",
        },
        cleanliness: "clean",
        water: "yes",
        privacy: "yes",
        notes: { mr: "दारांना कडी आहे.", kn: "ಬಾಗಿಲುಗಳಿಗೆ ಚಿಲಕ ಇದೆ.", hi: "दरवाजों में कुंडी है।", en: "Doors have latches." },
        reportedBy: "Volunteer Meena",
        confirmedAt: mins(15),
        expiresAt: mins(15) + EXPIRY_MS,
      },
    ],
  };
}

const g = globalThis as unknown as { __vaniDoot?: State };
function state(): State {
  if (!g.__vaniDoot) g.__vaniDoot = seedState();
  return g.__vaniDoot;
}

export const store = {
  now: () => Date.now() + state().clockOffsetMs,
  dindis: (): Dindi[] => DINDIS,
  dindi: (n: number) => DINDIS.find((d) => d.number === n),
  haltAreas: (): HaltArea[] => HALT_AREAS,
  haltArea: (id: string) => HALT_AREAS.find((a) => a.id === id),
  campUpdates: () => state().campUpdates,
  toiletReports: () => state().toiletReports,
  logs: () => state().logs,
  settings: () => ({ clockOffsetMs: state().clockOffsetMs, simulateLlmFailure: state().simulateLlmFailure }),

  publishCamp(input: Omit<CampUpdate, "id" | "confirmedAt" | "expiresAt" | "supersededBy">): CampUpdate {
    const s = state();
    const now = store.now();
    const update: CampUpdate = { ...input, id: randomUUID(), confirmedAt: now, expiresAt: now + EXPIRY_MS };
    for (const u of s.campUpdates) {
      if (u.dindiNumber === input.dindiNumber && !u.supersededBy) u.supersededBy = update.id;
    }
    s.campUpdates.push(update);
    return update;
  },

  publishToilet(
    input: Omit<ToiletReport, "id" | "confirmedAt" | "expiresAt" | "supersededBy"> & { replacesId?: string },
  ): ToiletReport {
    const s = state();
    const now = store.now();
    const { replacesId, ...fields } = input;
    const report: ToiletReport = { ...fields, id: randomUUID(), confirmedAt: now, expiresAt: now + EXPIRY_MS };
    // Same place in the same area, matched on whichever language the location was confirmed in.
    const key = (r: ToiletReport) => {
      const place = (r.location.en || r.location.mr || r.location.hi || r.location.kn).trim().toLowerCase();
      return place ? `${r.haltAreaId}|${place}` : null;
    };
    const reportKey = key(report);
    for (const r of s.toiletReports) {
      if (r.supersededBy) continue;
      const replaced = replacesId
        ? r.id === replacesId && r.haltAreaId === report.haltAreaId
        : reportKey !== null && key(r) === reportKey;
      if (replaced) r.supersededBy = report.id;
    }
    s.toiletReports.push(report);
    return report;
  },

  addLog(kind: string, queryText: string, status: string) {
    const s = state();
    s.logs.unshift({ id: randomUUID(), at: store.now(), kind, queryText: queryText.slice(0, 200), status });
    s.logs.length = Math.min(s.logs.length, 50);
  },

  setClockOffsetMinutes(minutes: number) {
    state().clockOffsetMs = minutes * 60000;
  },
  setSimulateLlmFailure(on: boolean) {
    state().simulateLlmFailure = on;
  },
  reset() {
    g.__vaniDoot = seedState();
  },
};
