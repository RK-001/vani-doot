import { z } from "zod";
import { MAX_TEXT_LENGTH } from "@/lib/domain/config";
import { normalizeDigits } from "@/lib/domain/numbers";

const short = z.string().trim().max(300);
export const l10nSchema = z.object({ mr: short, kn: short, hi: short, en: short });

export const ratingSchema = z.enum(["clean", "ok", "dirty", "unknown"]);
export const yesNoSchema = z.enum(["yes", "no", "unknown"]);
export const langSchema = z.enum(["mr", "kn", "hi", "en"]);
export const textSchema = z.string().trim().min(1).max(MAX_TEXT_LENGTH);

// ---- Lenient schemas for model output: one odd field must not discard the whole extraction. ----

// `.default(null)` makes missing keys still reach the transform (Zod v4 otherwise leaves them undefined and fails).
const anyIn = () => z.unknown().default(null);

const aiText = anyIn().transform((v) =>
  typeof v === "string" ? v.trim().slice(0, 300) : typeof v === "number" ? String(v) : "",
);
const aiL10n = anyIn()
  .transform((v) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {}))
  .pipe(z.object({ mr: aiText, kn: aiText, hi: aiText, en: aiText }));
const aiNumber = anyIn().transform((v) => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(normalizeDigits(v).trim()) : NaN;
  return Number.isInteger(n) && n >= 0 && n <= 9999 && !(typeof v === "string" && v.trim() === "") ? n : null;
});
const aiEnum = <T extends string>(values: readonly T[]) =>
  anyIn().transform((v) => {
    const s = typeof v === "string" ? v.trim().toLowerCase() : "";
    return (values as readonly string[]).includes(s) ? (s as T) : ("unknown" as T);
  });
const aiNotes = anyIn().transform((v) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 300)).slice(0, 10) : [],
);

export const campExtractionSchema = z.object({
  dindiNumber: aiNumber,
  landmark: aiL10n,
  directions: aiL10n,
  timing: aiL10n,
  uncertainty: aiNotes,
});
export type CampExtraction = z.infer<typeof campExtractionSchema>;

export const toiletExtractionSchema = z.object({
  location: aiL10n,
  cleanliness: aiEnum(["clean", "ok", "dirty", "unknown"] as const),
  water: aiEnum(["yes", "no", "unknown"] as const),
  privacy: aiEnum(["yes", "no", "unknown"] as const),
  notes: aiL10n,
  uncertainty: aiNotes,
});
export type ToiletExtraction = z.infer<typeof toiletExtractionSchema>;

export const queryIntentSchema = z.object({
  kind: aiEnum(["camp", "toilet", "unknown"] as const),
  dindiNumber: aiNumber,
});
export type QueryIntent = z.infer<typeof queryIntentSchema>;

// ---- Strict schemas for what a human confirms and publishes. ----

export const publishCampSchema = z.object({
  dindiNumber: z.number().int(),
  pin: z.string().min(1).max(10),
  rawText: textSchema,
  landmark: l10nSchema,
  directions: l10nSchema,
  timing: l10nSchema,
});

export const publishToiletSchema = z.object({
  haltAreaId: z.string().min(1).max(40),
  reportedBy: z.string().trim().min(1).max(60),
  rawText: textSchema,
  location: l10nSchema,
  cleanliness: ratingSchema,
  water: yesNoSchema,
  privacy: yesNoSchema,
  notes: l10nSchema,
  replacesId: z.string().max(60).optional(),
});
