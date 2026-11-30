import { describe, expect, it } from "vitest";
import { DINDIS, HALT_AREAS } from "@/data/seed";
import { EXPIRY_MS } from "@/lib/domain/config";
import { findCampUpdate, findToiletReports } from "@/lib/domain/lookup";
import { extractNumberCandidates, normalizeDigits } from "@/lib/domain/numbers";
import { foreignScript } from "@/lib/domain/script";
import { resolveQuery } from "@/lib/domain/query";
import { emptyL10n, type CampUpdate, type ToiletReport } from "@/lib/domain/types";
import { extractCamp, isUnambiguous, ruleIntent } from "@/lib/providers/extract";
import { campExtractionSchema, toiletExtractionSchema } from "@/lib/providers/schemas";
import { store } from "@/lib/store/store";

const T0 = 1_700_000_000_000;
const camp = (over: Partial<CampUpdate> = {}): CampUpdate => ({
  id: "c1",
  dindiNumber: 47,
  rawText: "x",
  landmark: emptyL10n("Maruti temple"),
  directions: emptyL10n("Behind school."),
  timing: emptyL10n(""),
  confirmedBy: "Ramesh Patil",
  confirmedAt: T0,
  expiresAt: T0 + EXPIRY_MS,
  ...over,
});
const toilet = (over: Partial<ToiletReport> = {}): ToiletReport => ({
  id: "t1",
  haltAreaId: "wakhari",
  rawText: "x",
  location: emptyL10n("Bus stand toilets"),
  cleanliness: "clean",
  water: "yes",
  privacy: "yes",
  notes: emptyL10n(""),
  reportedBy: "Meena",
  confirmedAt: T0,
  expiresAt: T0 + EXPIRY_MS,
  ...over,
});

describe("numbers", () => {
  it("normalizes Devanagari and Kannada digits", () => {
    expect(normalizeDigits("दिंडी ४७")).toBe("दिंडी 47");
    expect(normalizeDigits("ದಿಂಡಿ ೪೭")).toBe("ದಿಂಡಿ 47");
  });
  it("finds digits and English words, including self-corrections", () => {
    expect(extractNumberCandidates("Dindi forty seven")).toEqual([47]);
    expect(extractNumberCandidates("दिंडी ४७ नाही ४८").sort()).toEqual([47, 48]);
    expect(extractNumberCandidates("no number here")).toEqual([]);
  });
});

describe("camp lookup expiry", () => {
  it("is found until the boundary, expired at 60:00", () => {
    expect(findCampUpdate([camp()], 47, T0 + EXPIRY_MS - 1).status).toBe("found");
    expect(findCampUpdate([camp()], 47, T0 + EXPIRY_MS).status).toBe("expired");
  });
  it("returns none for a Dindi without updates and ignores superseded updates", () => {
    expect(findCampUpdate([camp()], 12, T0).status).toBe("none");
    const old = camp({ id: "old", supersededBy: "new" });
    const fresh = camp({ id: "new", confirmedAt: T0 + 5, expiresAt: T0 + 5 + EXPIRY_MS, landmark: emptyL10n("School") });
    const r = findCampUpdate([old, fresh], 47, T0 + 10);
    expect(r.status === "found" && r.update.id).toBe("new");
  });
});

describe("toilet lookup", () => {
  it("excludes expired and superseded reports", () => {
    const reports = [toilet(), toilet({ id: "t2", supersededBy: "t3" }), toilet({ id: "t4", haltAreaId: "velapur" })];
    expect(findToiletReports(reports, "wakhari", T0 + EXPIRY_MS - 1).fresh.map((r) => r.id)).toEqual(["t1"]);
    const expired = findToiletReports(reports, "wakhari", T0 + EXPIRY_MS);
    expect(expired.fresh).toEqual([]);
    expect(expired.expiredCount).toBe(1);
  });
});

describe("resolveQuery", () => {
  const base = {
    lang: "en" as const,
    haltAreaId: "wakhari",
    now: T0 + 60000,
    dindis: DINDIS,
    haltAreas: HALT_AREAS,
    campUpdates: [camp()],
    toiletReports: [toilet()],
  };
  it("answers a confirmed camp from the record", () => {
    const r = resolveQuery({ ...base, text: "Dindi 47", intent: { kind: "camp", dindiNumber: 47 } });
    expect(r.status).toBe("found");
    expect(r.answer).toContain("Maruti temple");
    expect(r.answer).toContain("Ramesh Patil");
  });
  it("punctuates confirmed fields and speaks timing only when given", () => {
    const update = camp({ directions: emptyL10n("Behind the ST stand"), timing: emptyL10n("until 6 pm") });
    const r = resolveQuery({ ...base, campUpdates: [update], text: "Dindi 47", intent: { kind: "camp", dindiNumber: 47 } });
    expect(r.answer).toBe("Dindi 47 is now at Maruti temple. Behind the ST stand. Timing: until 6 pm. Confirmed by Ramesh Patil 1 minute ago.");
    const plain = resolveQuery({ ...base, text: "Dindi 47", intent: { kind: "camp", dindiNumber: 47 } });
    expect(plain.answer).not.toContain("Timing");
  });
  it("never guesses: unknown, unconfirmed and expired give honest answers", () => {
    expect(resolveQuery({ ...base, text: "Dindi 999", intent: { kind: "camp", dindiNumber: 999 } }).status).toBe("unknown_dindi");
    expect(resolveQuery({ ...base, text: "Dindi 12", intent: { kind: "camp", dindiNumber: 12 } }).status).toBe("none");
    expect(resolveQuery({ ...base, now: T0 + EXPIRY_MS, text: "Dindi 47", intent: { kind: "camp", dindiNumber: 47 } }).status).toBe("expired");
  });
  it("speaks the help point only when it cannot give a confirmed answer", () => {
    const found = resolveQuery({ ...base, text: "Dindi 47", intent: { kind: "camp", dindiNumber: 47 } });
    expect(found.spoken).toBe(found.answer);
    const none = resolveQuery({ ...base, text: "Dindi 12", intent: { kind: "camp", dindiNumber: 12 } });
    expect(none.spoken).toContain(none.helpPoint);
  });
  it("asks for confirmation when AI and text disagree on the number", () => {
    const r = resolveQuery({ ...base, text: "Dindi 47", intent: { kind: "camp", dindiNumber: 74 } });
    expect(r.status).toBe("confirm");
    expect(r.answer).toContain("47");
  });
  it("accepts a self-corrected number present in the text", () => {
    const r = resolveQuery({ ...base, text: "Dindi 47 no 12", intent: { kind: "camp", dindiNumber: 12 } });
    expect(r.status).toBe("none");
  });
  it("treats unclear input as unclear, with the help point", () => {
    const r = resolveQuery({ ...base, text: "hello", intent: { kind: "unknown" } });
    expect(r.status).toBe("unclear");
    expect(r.helpPoint).toContain("Wakhari");
  });
  it("answers toilets by area and reports none after expiry", () => {
    expect(resolveQuery({ ...base, text: "toilet", intent: { kind: "toilet" } }).status).toBe("found");
    expect(resolveQuery({ ...base, now: T0 + EXPIRY_MS, text: "toilet", intent: { kind: "toilet" } }).status).toBe("none");
    expect(resolveQuery({ ...base, haltAreaId: "velapur", text: "toilet", intent: { kind: "toilet" } }).status).toBe("none");
  });
  it("never leaves a hole when a language version was left blank", () => {
    const enOnly = camp({ landmark: { mr: "", kn: "", hi: "", en: "Vitthal temple" }, directions: emptyL10n("") });
    const mr = resolveQuery({ ...base, lang: "mr", campUpdates: [enOnly], text: "Dindi 47", intent: { kind: "camp", dindiNumber: 47 } });
    expect(mr.answer).toContain("सध्या Vitthal temple येथे");
    const mrOnly = toilet({ location: { mr: "शाळेजवळ", kn: "", hi: "हिंदी जगह", en: "" } });
    const kn = resolveQuery({ ...base, lang: "kn", toiletReports: [mrOnly], text: "toilet", intent: { kind: "toilet" } });
    expect(kn.answer).toContain("ಇತ್ತೀಚಿನ ವರದಿಗಳು. शाळेजवळ:");
    const hi = resolveQuery({ ...base, lang: "hi", toiletReports: [mrOnly], text: "toilet", intent: { kind: "toilet" } });
    expect(hi.answer).toContain("हिंदी जगह:");
  });
});

describe("ruleIntent fallback", () => {
  it("detects toilet words in several scripts and a single number as camp", () => {
    expect(ruleIntent("शौचालय कुठे आहे").kind).toBe("toilet");
    expect(ruleIntent("ಶೌಚಾಲಯ ಎಲ್ಲಿದೆ").kind).toBe("toilet");
    expect(ruleIntent("दिंडी ४७")).toEqual({ kind: "camp", dindiNumber: 47 });
    expect(ruleIntent("hello").kind).toBe("unknown");
  });
  it("sends only ambiguous requests to the AI", () => {
    expect(isUnambiguous("Dindi 47 kuthe aahe")).toBe(true);
    expect(isUnambiguous("ಶೌಚಾಲಯ ಎಲ್ಲಿದೆ")).toBe(true);
    expect(isUnambiguous("दिंडी सत्तेचाळीस")).toBe(false);
    expect(isUnambiguous("Dindi 47 nahi 48")).toBe(false);
    expect(isUnambiguous("toilet near Dindi 47 camp")).toBe(false);
  });
  it("does not treat a stray number as a Dindi without asking the AI", () => {
    expect(isUnambiguous("४७")).toBe(true);
    expect(isUnambiguous("I lost my group 2 hours ago")).toBe(false);
    expect(isUnambiguous("संडास कुठे आहे")).toBe(true);
    expect(ruleIntent("sandas kuthe aahe").kind).toBe("toilet");
  });
});

describe("AI output parsing", () => {
  it("keeps a usable extraction when the model returns odd types", () => {
    const parsed = toiletExtractionSchema.parse({
      location: { en: "Bus stand", mr: 5 },
      cleanliness: "Clean",
      water: "maybe",
      notes: null,
    });
    expect(parsed.location).toEqual({ en: "Bus stand", mr: "5", kn: "", hi: "" });
    expect(parsed.cleanliness).toBe("clean");
    expect(parsed.water).toBe("unknown");
    expect(parsed.privacy).toBe("unknown");
    expect(parsed.notes).toEqual({ mr: "", kn: "", hi: "", en: "" });
  });
  it("reads Dindi numbers given as strings or script digits, else null", () => {
    expect(campExtractionSchema.parse({ dindiNumber: "४७" }).dindiNumber).toBe(47);
    expect(campExtractionSchema.parse({ dindiNumber: "" }).dindiNumber).toBeNull();
    expect(campExtractionSchema.parse({ dindiNumber: "forty" }).dindiNumber).toBeNull();
  });
});

describe("script check", () => {
  it("flags a foreign Indic script but allows code-mixed Latin words", () => {
    expect(foreignScript("ಮಾರುತಿ मंदिर", "hi")).toBe("kannada");
    expect(foreignScript("बस ನಿಲ್ದಾಣ", "kn")).toBe("devanagari");
    expect(foreignScript("ಶೌಚಾಲಯ (dirty)", "en")).toBe("kannada");
    expect(foreignScript("एसटी स्टँड, ST stand", "mr")).toBeNull();
    expect(foreignScript("", "kn")).toBeNull();
  });
});

describe("camp extraction fallback (no AI)", () => {
  it("keeps the Dindi number but strips it from the landmark", async () => {
    delete process.env.SARVAM_API_KEY;
    const r = await extractCamp("दिंडी ४७ मारुती मंदिर, शाळेच्या मागे");
    expect(r.source).toBe("fallback");
    expect(r.data.dindiNumber).toBe(47);
    expect(r.data.landmark.mr).toBe("मारुती मंदिर, शाळेच्या मागे");
  });
});

describe("toilet corrections", () => {
  it("an explicit correction supersedes the chosen report even if the wording differs", () => {
    store.reset();
    const original = store.toiletReports()[0];
    const fields = { ...toilet(), id: undefined, confirmedAt: undefined, expiresAt: undefined };
    const correction = store.publishToilet({
      ...fields,
      haltAreaId: original.haltAreaId,
      location: emptyL10n("Toilets by the bus depot"),
      cleanliness: "dirty",
      replacesId: original.id,
    });
    const active = findToiletReports(store.toiletReports(), original.haltAreaId, store.now()).fresh;
    expect(active.map((r) => r.id)).toEqual([correction.id]);
  });
  it("reports confirmed only in Marathi at different places do not replace each other", () => {
    store.reset();
    const fields = { ...toilet(), id: undefined, confirmedAt: undefined, expiresAt: undefined, haltAreaId: "velapur" };
    store.publishToilet({ ...fields, location: { mr: "शाळेजवळ", kn: "", hi: "", en: "" } });
    store.publishToilet({ ...fields, location: { mr: "मंदिराजवळ", kn: "", hi: "", en: "" } });
    store.publishToilet({ ...fields, location: { mr: "मंदिराजवळ", kn: "", hi: "", en: "" }, cleanliness: "dirty" });
    const active = findToiletReports(store.toiletReports(), "velapur", store.now()).fresh;
    const summary = active.map((r) => `${r.location.mr}:${r.cleanliness}`).sort();
    expect(summary).toEqual(["मंदिराजवळ:dirty", "शाळेजवळ:clean"]);
  });
});
