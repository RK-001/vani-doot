export const LANGS = ["mr", "kn", "hi", "en"] as const;
export type Lang = (typeof LANGS)[number];
export type L10n = Record<Lang, string>;

export const LANG_LABELS: Record<Lang, string> = {
  mr: "मराठी",
  kn: "ಕನ್ನಡ",
  hi: "हिन्दी",
  en: "English",
};

export const SARVAM_LANG_CODES: Record<Lang, string> = {
  mr: "mr-IN",
  kn: "kn-IN",
  hi: "hi-IN",
  en: "en-IN",
};

export type Rating = "clean" | "ok" | "dirty" | "unknown";
export type YesNo = "yes" | "no" | "unknown";

export interface HaltArea {
  id: string;
  name: L10n;
  helpPoint: L10n;
}

export interface Dindi {
  number: number;
  name: string;
  leaderName: string;
  pin: string;
}

export interface CampUpdate {
  id: string;
  dindiNumber: number;
  rawText: string;
  landmark: L10n;
  directions: L10n;
  timing: L10n;
  confirmedBy: string;
  confirmedAt: number;
  expiresAt: number;
  supersededBy?: string;
}

export interface ToiletReport {
  id: string;
  haltAreaId: string;
  rawText: string;
  location: L10n;
  cleanliness: Rating;
  water: YesNo;
  privacy: YesNo;
  notes: L10n;
  reportedBy: string;
  confirmedAt: number;
  expiresAt: number;
  supersededBy?: string;
}

export interface LookupLog {
  id: string;
  at: number;
  kind: string;
  queryText: string;
  status: string;
}

export function emptyL10n(value = ""): L10n {
  return { mr: value, kn: value, hi: value, en: value };
}

// Closest script first (Marathi and Hindi share Devanagari), then English.
const FALLBACK_ORDER: Record<Lang, Lang[]> = {
  mr: ["mr", "hi", "en", "kn"],
  hi: ["hi", "mr", "en", "kn"],
  kn: ["kn", "en", "mr", "hi"],
  en: ["en", "mr", "hi", "kn"],
};

/**
 * The confirmed text for a language, or the nearest confirmed version when that language was left blank,
 * so an answer never has a hole where the place name should be.
 */
export function pickL10n(value: L10n, lang: Lang): string {
  for (const l of FALLBACK_ORDER[lang]) {
    const v = value[l]?.trim();
    if (v) return v;
  }
  return "";
}
