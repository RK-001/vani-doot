import { pickL10n, type CampUpdate, type HaltArea, type Lang, type Rating, type ToiletReport, type YesNo } from "./types";
import { minutesAgo } from "./lookup";

type Fn = (a: Record<string, string | number>) => string;
const t = (mr: Fn, kn: Fn, hi: Fn, en: Fn): Record<Lang, Fn> => ({ mr, kn, hi, en });

// Fixed, human-reviewable sentence templates. The AI never composes pilgrim answers.
const CAMP_FOUND = t(
  (a) => `दिंडी ${a.n} सध्या ${a.landmark} येथे आहे. ${a.directions} ${a.timing} ${a.by} यांनी ${a.ago} खात्री केली.`,
  (a) => `ದಿಂಡಿ ${a.n} ಈಗ ${a.landmark} ಬಳಿ ಇದೆ. ${a.directions} ${a.timing} ${a.by} ಅವರು ${a.ago} ಖಚಿತಪಡಿಸಿದ್ದಾರೆ.`,
  (a) => `दिंडी ${a.n} अभी ${a.landmark} पर है। ${a.directions} ${a.timing} ${a.by} ने ${a.ago} पुष्टि की।`,
  (a) => `Dindi ${a.n} is now at ${a.landmark}. ${a.directions} ${a.timing} Confirmed by ${a.by} ${a.ago}.`,
);

const TIMING_LABEL: Record<Lang, string> = { mr: "वेळ:", kn: "ಸಮಯ:", hi: "समय:", en: "Timing:" };

/** Ends a confirmed free-text field as a sentence so it never runs into the next part of the answer. */
export function asSentence(text: string, lang: Lang): string {
  const s = text.trim().replace(/[,;:\s]+$/u, "");
  if (!s) return "";
  return /[.!?।]$/u.test(s) ? s : `${s}${lang === "hi" ? "।" : "."}`;
}

const CAMP_NONE = t(
  (a) => `दिंडी ${a.n} साठी अद्याप खात्रीशीर माहिती नाही.`,
  (a) => `ದಿಂಡಿ ${a.n} ಗೆ ಇನ್ನೂ ಖಚಿತ ಮಾಹಿತಿ ಇಲ್ಲ.`,
  (a) => `दिंडी ${a.n} की अभी कोई पुष्टि की हुई जानकारी नहीं है।`,
  (a) => `There is no confirmed update for Dindi ${a.n} yet.`,
);

const CAMP_UNKNOWN = t(
  (a) => `दिंडी ${a.n} ही नोंदणीकृत दिंडी नाही. कृपया क्रमांक तपासा.`,
  (a) => `ದಿಂಡಿ ${a.n} ನೋಂದಾಯಿತ ದಿಂಡಿ ಅಲ್ಲ. ದಯವಿಟ್ಟು ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.`,
  (a) => `दिंडी ${a.n} पंजीकृत दिंडी नहीं है। कृपया नंबर जांचें।`,
  (a) => `Dindi ${a.n} is not a registered Dindi. Please check the number.`,
);

const CAMP_EXPIRED = t(
  (a) => `दिंडी ${a.n} ची शेवटची माहिती एक तासापेक्षा जुनी आहे, म्हणून सध्याचे ठिकाण सांगता येत नाही.`,
  (a) => `ದಿಂಡಿ ${a.n} ರ ಕೊನೆಯ ಮಾಹಿತಿ ಒಂದು ಗಂಟೆಗಿಂತ ಹಳೆಯದು, ಆದ್ದರಿಂದ ಈಗಿನ ಸ್ಥಳ ಹೇಳಲು ಸಾಧ್ಯವಿಲ್ಲ.`,
  (a) => `दिंडी ${a.n} की आखिरी जानकारी एक घंटे से पुरानी है, इसलिए अभी की जगह बताना संभव नहीं है।`,
  (a) => `The last update for Dindi ${a.n} is over an hour old, so its current location cannot be given.`,
);

const UNCLEAR = t(
  () => `मला नीट समजले नाही. कृपया दिंडी क्रमांक सांगा किंवा शौचालयाबद्दल विचारा.`,
  () => `ನನಗೆ ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ದಿಂಡಿ ಸಂಖ್ಯೆ ಹೇಳಿ ಅಥವಾ ಶೌಚಾಲಯದ ಬಗ್ಗೆ ಕೇಳಿ.`,
  () => `मुझे ठीक से समझ नहीं आया। कृपया दिंडी नंबर बताएं या शौचालय के बारे में पूछें।`,
  () => `I did not understand. Please say a Dindi number or ask about a toilet.`,
);

const CONFIRM_NUMBER = t(
  (a) => `तुम्ही दिंडी ${a.n} विचारत आहात का? कृपया पुन्हा क्रमांक टाइप करा किंवा सांगा.`,
  (a) => `ನೀವು ದಿಂಡಿ ${a.n} ಬಗ್ಗೆ ಕೇಳುತ್ತಿದ್ದೀರಾ? ದಯವಿಟ್ಟು ಸಂಖ್ಯೆಯನ್ನು ಮತ್ತೆ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಹೇಳಿ.`,
  (a) => `क्या आप दिंडी ${a.n} पूछ रहे हैं? कृपया नंबर फिर से बोलें या टाइप करें।`,
  (a) => `Did you mean Dindi ${a.n}? Please type or say the number again to confirm.`,
);

const TOILET_NONE = t(
  (a) => `${a.area} येथे अलीकडील खात्रीशीर शौचालय अहवाल नाही.`,
  (a) => `${a.area} ಪ್ರದೇಶದಲ್ಲಿ ಇತ್ತೀಚಿನ ಖಚಿತ ಶೌಚಾಲಯ ವರದಿ ಇಲ್ಲ.`,
  (a) => `${a.area} में हाल की पुष्टि की हुई शौचालय रिपोर्ट नहीं है।`,
  (a) => `There is no recent confirmed toilet report for ${a.area}.`,
);

const TOILET_ITEM = t(
  (a) => `${a.loc}: स्वच्छता ${a.clean}, पाणी ${a.water}, गोपनीयता ${a.privacy}. ${a.notes} ${a.by} यांनी ${a.ago} तपासले.`,
  (a) => `${a.loc}: ಸ್ವಚ್ಛತೆ ${a.clean}, ನೀರು ${a.water}, ಗೋಪ್ಯತೆ ${a.privacy}. ${a.notes} ${a.by} ಅವರು ${a.ago} ಪರಿಶೀಲಿಸಿದ್ದಾರೆ.`,
  (a) => `${a.loc}: सफाई ${a.clean}, पानी ${a.water}, गोपनीयता ${a.privacy}। ${a.notes} ${a.by} ने ${a.ago} जांचा।`,
  (a) => `${a.loc}: cleanliness ${a.clean}, water ${a.water}, privacy ${a.privacy}. ${a.notes} Checked by ${a.by} ${a.ago}.`,
);

const TOILET_INTRO = t(
  (a) => `${a.area} येथील अलीकडील अहवाल.`,
  (a) => `${a.area} ಪ್ರದೇಶದ ಇತ್ತೀಚಿನ ವರದಿಗಳು.`,
  (a) => `${a.area} की हाल की रिपोर्ट।`,
  (a) => `Recent reports for ${a.area}.`,
);

const HELP_PREFIX: Record<Lang, string> = {
  mr: "मदतीसाठी:",
  kn: "ಸಹಾಯಕ್ಕಾಗಿ:",
  hi: "मदद के लिए:",
  en: "For help:",
};

/** "just now" / "N minutes ago" phrased naturally in each language. */
export function agoPhrase(min: number, lang: Lang): string {
  if (min < 1) return { mr: "आत्ताच", kn: "ಈಗಷ್ಟೇ", hi: "अभी-अभी", en: "just now" }[lang];
  switch (lang) {
    case "mr":
      return min === 1 ? "1 मिनिटापूर्वी" : `${min} मिनिटांपूर्वी`;
    case "kn":
      return min === 1 ? "1 ನಿಮಿಷದ ಹಿಂದೆ" : `${min} ನಿಮಿಷಗಳ ಹಿಂದೆ`;
    case "hi":
      return `${min} मिनट पहले`;
    default:
      return min === 1 ? "1 minute ago" : `${min} minutes ago`;
  }
}

const RATING: Record<Rating, Record<Lang, string>> = {
  clean: { mr: "स्वच्छ", kn: "ಸ್ವಚ್ಛ", hi: "साफ", en: "clean" },
  ok: { mr: "ठीक", kn: "ಸರಿ", hi: "ठीक", en: "okay" },
  dirty: { mr: "अस्वच्छ", kn: "ಅಸ್ವಚ್ಛ", hi: "गंदा", en: "dirty" },
  unknown: { mr: "नोंद नाही", kn: "ಮಾಹಿತಿ ಇಲ್ಲ", hi: "जानकारी नहीं", en: "not reported" },
};

const YESNO: Record<YesNo, Record<Lang, string>> = {
  yes: { mr: "आहे", kn: "ಇದೆ", hi: "है", en: "available" },
  no: { mr: "नाही", kn: "ಇಲ್ಲ", hi: "नहीं", en: "not available" },
  unknown: { mr: "नोंद नाही", kn: "ಮಾಹಿತಿ ಇಲ್ಲ", hi: "जानकारी नहीं", en: "not reported" },
};

const PRIVACY: Record<YesNo, Record<Lang, string>> = {
  yes: { mr: "आहे", kn: "ಇದೆ", hi: "है", en: "yes" },
  no: { mr: "नाही", kn: "ಇಲ್ಲ", hi: "नहीं", en: "no" },
  unknown: YESNO.unknown,
};

export function campFoundAnswer(u: CampUpdate, lang: Lang, now: number): string {
  const timing = pickL10n(u.timing, lang);
  return CAMP_FOUND[lang]({
    n: u.dindiNumber,
    landmark: pickL10n(u.landmark, lang).replace(/[.।]+$/u, ""),
    directions: asSentence(pickL10n(u.directions, lang), lang),
    timing: timing ? `${TIMING_LABEL[lang]} ${asSentence(timing, lang)}` : "",
    by: u.confirmedBy,
    ago: agoPhrase(minutesAgo(u.confirmedAt, now), lang),
  }).replace(/\s+/g, " ");
}

export const campNoneAnswer = (n: number, lang: Lang) => CAMP_NONE[lang]({ n });
export const campUnknownAnswer = (n: number, lang: Lang) => CAMP_UNKNOWN[lang]({ n });
export const campExpiredAnswer = (n: number, lang: Lang) => CAMP_EXPIRED[lang]({ n });
export const unclearAnswer = (lang: Lang) => UNCLEAR[lang]({});
export const confirmNumberAnswer = (n: number, lang: Lang) => CONFIRM_NUMBER[lang]({ n });
export const toiletNoneAnswer = (area: HaltArea, lang: Lang) => TOILET_NONE[lang]({ area: area.name[lang] });

export function toiletFoundAnswer(area: HaltArea, reports: ToiletReport[], lang: Lang, now: number): string {
  const items = reports.slice(0, 3).map((r) =>
    TOILET_ITEM[lang]({
      loc: pickL10n(r.location, lang).replace(/[.।:]+$/u, ""),
      clean: RATING[r.cleanliness][lang],
      water: YESNO[r.water][lang],
      privacy: PRIVACY[r.privacy][lang],
      notes: asSentence(pickL10n(r.notes, lang), lang),
      by: r.reportedBy,
      ago: agoPhrase(minutesAgo(r.confirmedAt, now), lang),
    }).replace(/\s+/g, " "),
  );
  return [TOILET_INTRO[lang]({ area: area.name[lang] }), ...items].join(" ");
}

export function helpPointLine(area: HaltArea | undefined, lang: Lang): string {
  return area ? `${HELP_PREFIX[lang]} ${area.helpPoint[lang]}` : "";
}
