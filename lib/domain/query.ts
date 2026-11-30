import {
  campExpiredAnswer,
  campFoundAnswer,
  campNoneAnswer,
  campUnknownAnswer,
  confirmNumberAnswer,
  helpPointLine,
  toiletFoundAnswer,
  toiletNoneAnswer,
  unclearAnswer,
} from "./answers";
import { findCampUpdate, findToiletReports, minutesLeft } from "./lookup";
import { extractNumberCandidates } from "./numbers";
import type { CampUpdate, Dindi, HaltArea, Lang, ToiletReport } from "./types";

export type QueryStatus = "found" | "none" | "expired" | "unknown_dindi" | "unclear" | "confirm";

export interface QueryResult {
  kind: "camp" | "toilet" | "unknown";
  status: QueryStatus;
  answer: string;
  helpPoint: string;
  /** What is read aloud: the answer, plus the help point whenever we cannot give a confirmed answer. */
  spoken: string;
  minutesLeft?: number;
}

export interface QueryInput {
  intent: { kind: "camp" | "toilet" | "unknown"; dindiNumber?: number | null };
  text: string;
  lang: Lang;
  haltAreaId: string;
  now: number;
  dindis: Dindi[];
  haltAreas: HaltArea[];
  campUpdates: CampUpdate[];
  toiletReports: ToiletReport[];
}

/**
 * Deterministic lookup. The AI only supplies the intent; every word of the answer
 * comes from templates plus confirmed records.
 */
export function resolveQuery(input: QueryInput): QueryResult {
  const { intent, text, lang, haltAreaId, now } = input;
  const area = input.haltAreas.find((a) => a.id === haltAreaId) ?? input.haltAreas[0];
  const helpPoint = helpPointLine(area, lang);
  const result = (kind: QueryResult["kind"], status: QueryStatus, answer: string, expiresAt?: number): QueryResult => ({
    kind,
    status,
    answer,
    helpPoint,
    spoken: status === "found" ? answer : `${answer} ${helpPoint}`.trim(),
    ...(expiresAt !== undefined ? { minutesLeft: minutesLeft(expiresAt, now) } : {}),
  });

  if (intent.kind === "toilet") {
    const { fresh } = findToiletReports(input.toiletReports, area.id, now);
    if (fresh.length === 0) return result("toilet", "none", toiletNoneAnswer(area, lang));
    const soonest = Math.min(...fresh.map((r) => r.expiresAt));
    return result("toilet", "found", toiletFoundAnswer(area, fresh, lang, now), soonest);
  }

  if (intent.kind === "camp") {
    const candidates = extractNumberCandidates(text);
    let number = intent.dindiNumber ?? null;
    if (number === null) {
      if (candidates.length !== 1) return result("unknown", "unclear", unclearAnswer(lang));
      number = candidates[0];
    } else if (candidates.length > 0 && !candidates.includes(number)) {
      // The AI and the plain-text parser disagree: ask rather than risk the wrong Dindi.
      return result("camp", "confirm", confirmNumberAnswer(candidates[0], lang));
    }

    if (!input.dindis.some((d) => d.number === number)) {
      return result("camp", "unknown_dindi", campUnknownAnswer(number, lang));
    }
    const found = findCampUpdate(input.campUpdates, number, now);
    if (found.status === "none") return result("camp", "none", campNoneAnswer(number, lang));
    if (found.status === "expired") return result("camp", "expired", campExpiredAnswer(number, lang));
    return result("camp", "found", campFoundAnswer(found.update, lang, now), found.update.expiresAt);
  }

  return result("unknown", "unclear", unclearAnswer(lang));
}
