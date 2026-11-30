import type { CampUpdate, ToiletReport } from "./types";

export type CampLookup =
  | { status: "found"; update: CampUpdate }
  | { status: "expired"; update: CampUpdate }
  | { status: "none" };

/** Newest non-superseded update wins; once it is past expiry it is reported as expired, never as current. */
export function findCampUpdate(updates: CampUpdate[], dindiNumber: number, now: number): CampLookup {
  const candidates = updates
    .filter((u) => u.dindiNumber === dindiNumber && !u.supersededBy)
    .sort((a, b) => b.confirmedAt - a.confirmedAt);
  const latest = candidates[0];
  if (!latest) return { status: "none" };
  return now < latest.expiresAt ? { status: "found", update: latest } : { status: "expired", update: latest };
}

export interface ToiletLookup {
  fresh: ToiletReport[];
  expiredCount: number;
}

/** Active reports for a halt area, newest first. Expired and superseded reports are never returned as fresh. */
export function findToiletReports(reports: ToiletReport[], haltAreaId: string, now: number): ToiletLookup {
  const forArea = reports.filter((r) => r.haltAreaId === haltAreaId && !r.supersededBy);
  const fresh = forArea.filter((r) => now < r.expiresAt).sort((a, b) => b.confirmedAt - a.confirmedAt);
  return { fresh, expiredCount: forArea.length - fresh.length };
}

export function minutesAgo(at: number, now: number): number {
  return Math.max(0, Math.floor((now - at) / 60000));
}

export function minutesLeft(expiresAt: number, now: number): number {
  return Math.max(0, Math.ceil((expiresAt - now) / 60000));
}
