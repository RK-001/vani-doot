import type { Lang } from "./types";

const SCRIPT_RANGES = {
  devanagari: /[\u0900-\u097F]/,
  kannada: /[\u0C80-\u0CFF]/,
} as const;

type Script = keyof typeof SCRIPT_RANGES;

const EXPECTED: Record<Lang, Script | null> = { mr: "devanagari", hi: "devanagari", kn: "kannada", en: null };

export const SCRIPT_NAMES: Record<Script, string> = { devanagari: "Devanagari (मराठी/हिन्दी)", kannada: "Kannada (ಕನ್ನಡ)" };

/**
 * Returns an Indic script that should not appear in this language's text, if any.
 * Latin is allowed everywhere because code-mixed words ("ST stand") are normal.
 */
export function foreignScript(text: string, lang: Lang): Script | null {
  for (const script of Object.keys(SCRIPT_RANGES) as Script[]) {
    if (script !== EXPECTED[lang] && SCRIPT_RANGES[script].test(text)) return script;
  }
  return null;
}
