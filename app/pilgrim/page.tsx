"use client";

import { useEffect, useRef, useState } from "react";
import { DictationHint, Notice } from "@/components/ui";
import { speakLabel, useSpeak } from "@/components/useSpeak";
import { LANGS, LANG_LABELS, type Lang, type L10n } from "@/lib/domain/types";

interface Area {
  id: string;
  name: L10n;
}
interface Result {
  kind: string;
  status: "found" | "none" | "expired" | "unknown_dindi" | "unclear" | "confirm";
  answer: string;
  helpPoint: string;
  spoken: string;
  lang: Lang;
  minutesLeft?: number;
  understoodBy: "rules" | "ai" | "fallback";
}

// The pilgrim screen follows the chosen language; leader, volunteer and operator screens stay in English.
const UI: Record<Lang, {
  title: string;
  lead: string;
  area: string;
  question: string;
  find: string;
  finding: string;
  play: string;
  stop: string;
  expires: (n: number) => string;
  noGuess: string;
  help: string;
  info: string;
  failed: string;
  offline: string;
}> = {
  mr: {
    title: "वारकरी",
    lead: "तुमच्या दिंडीचा मुक्काम (“दिंडी 47”) किंवा जवळचे शौचालय विचारा.",
    area: "मुक्कामाचे गाव (शौचालय व मदतीसाठी)",
    question: "तुमचा प्रश्न",
    find: "शोधा",
    finding: "शोधत आहे…",
    play: "▶ ऐका",
    stop: "■ थांबवा",
    expires: (n) => `ही माहिती सुमारे ${n} मिनिटांत कालबाह्य होईल.`,
    noGuess: "माहिती नसेल, जुनी असेल किंवा प्रश्न अस्पष्ट असेल तर आम्ही अंदाज सांगत नाही.",
    help: "मदत केंद्र",
    info: "उत्तरे फक्त नोंदणीकृत दिंडी प्रमुख किंवा स्वयंसेवकाने खात्री केलेल्या माहितीवरून दिली जातात, जी 1 तास वैध असते. ही माहिती-सेवा आहे, आपत्कालीन सेवा नाही.",
    failed: "काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा किंवा मदत केंद्रावर जा.",
    offline: "सेवेशी संपर्क झाला नाही. कृपया जवळच्या मदत केंद्रावर जा.",
  },
  kn: {
    title: "ಯಾತ್ರಿಕ",
    lead: "ನಿಮ್ಮ ದಿಂಡಿಯ ತಂಗುದಾಣ (“ದಿಂಡಿ 47”) ಅಥವಾ ಹತ್ತಿರದ ಶೌಚಾಲಯದ ಬಗ್ಗೆ ಕೇಳಿ.",
    area: "ತಂಗುವ ಊರು (ಶೌಚಾಲಯ ಮತ್ತು ಸಹಾಯಕ್ಕಾಗಿ)",
    question: "ನಿಮ್ಮ ಪ್ರಶ್ನೆ",
    find: "ಹುಡುಕಿ",
    finding: "ಹುಡುಕುತ್ತಿದೆ…",
    play: "▶ ಆಲಿಸಿ",
    stop: "■ ನಿಲ್ಲಿಸಿ",
    expires: (n) => `ಈ ಮಾಹಿತಿ ಸುಮಾರು ${n} ನಿಮಿಷಗಳಲ್ಲಿ ಅವಧಿ ಮೀರುತ್ತದೆ.`,
    noGuess: "ಮಾಹಿತಿ ಇಲ್ಲದಿದ್ದರೆ, ಹಳೆಯದಾಗಿದ್ದರೆ ಅಥವಾ ಪ್ರಶ್ನೆ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲದಿದ್ದರೆ ನಾವು ಊಹಿಸುವುದಿಲ್ಲ.",
    help: "ಸಹಾಯ ಕೇಂದ್ರ",
    info: "ಉತ್ತರಗಳು ನೋಂದಾಯಿತ ದಿಂಡಿ ಮುಖ್ಯಸ್ಥರು ಅಥವಾ ಸ್ವಯಂಸೇವಕರು ಖಚಿತಪಡಿಸಿದ ಮಾಹಿತಿಯಿಂದ ಮಾತ್ರ ಬರುತ್ತವೆ, ಇದು 1 ಗಂಟೆ ಮಾನ್ಯ. ಇದು ಮಾಹಿತಿ ಸೇವೆ, ತುರ್ತು ಸೇವೆ ಅಲ್ಲ.",
    failed: "ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಹೋಗಿ.",
    offline: "ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಲು ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಹೋಗಿ.",
  },
  hi: {
    title: "यात्री",
    lead: "अपनी दिंडी का पड़ाव (“दिंडी 47”) या पास का शौचालय पूछें।",
    area: "पड़ाव का गाँव (शौचालय और मदद के लिए)",
    question: "आपका सवाल",
    find: "खोजें",
    finding: "खोज रहे हैं…",
    play: "▶ सुनें",
    stop: "■ रोकें",
    expires: (n) => `यह जानकारी लगभग ${n} मिनट में पुरानी हो जाएगी।`,
    noGuess: "जानकारी न हो, पुरानी हो या सवाल साफ़ न हो, तो हम अंदाज़ा नहीं लगाते।",
    help: "सहायता केंद्र",
    info: "जवाब सिर्फ़ पंजीकृत दिंडी प्रमुख या स्वयंसेवक की पुष्टि की हुई जानकारी से मिलते हैं, जो 1 घंटे तक मान्य है। यह जानकारी सेवा है, आपातकालीन सेवा नहीं।",
    failed: "कुछ गड़बड़ हुई। कृपया फिर से कोशिश करें या सहायता केंद्र जाएँ।",
    offline: "सेवा से संपर्क नहीं हो सका। कृपया पास के सहायता केंद्र जाएँ।",
  },
  en: {
    title: "Pilgrim",
    lead: "Ask for your Dindi’s camp (“Dindi 47”) or for nearby toilets.",
    area: "Halt area (for toilets and help point)",
    question: "Your question",
    find: "Find",
    finding: "Finding…",
    play: "▶ Play",
    stop: "■ Stop",
    expires: (n) => `This information expires in about ${n} min.`,
    noGuess: "No guess is made when information is missing, old, or unclear.",
    help: "Human help",
    info: "Answers come only from updates confirmed by a registered Dindi leader or volunteer, valid for 1 hour. This is information help, not an emergency service.",
    failed: "Something went wrong. Please try again or visit the help point.",
    offline: "Could not reach the service. Please visit the nearest help point.",
  },
};

export default function PilgrimPage() {
  const [lang, setLang] = useState<Lang>("mr");
  const [areas, setAreas] = useState<Area[]>([]);
  const [areaId, setAreaId] = useState("wakhari");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const { state, play, stop } = useSpeak();
  const answerRef = useRef<HTMLDivElement>(null);
  const ui = UI[lang];

  // On a phone the answer would land below the fold; bring it into view.
  useEffect(() => {
    if (result) answerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  useEffect(() => {
    fetch("/api/state")
      .then((r) => r.json())
      .then((s) => setAreas(s.haltAreas))
      .catch(() => setError(UI.en.offline));
  }, []);

  async function find(answerLang: Lang = lang, area: string = areaId) {
    if (!text.trim() || busy) return;
    stop();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang: answerLang, haltAreaId: area }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? UI[answerLang].failed);
        return;
      }
      setResult(data);
      void play(data.spoken, data.lang);
    } catch {
      setError(UI[answerLang].offline);
    } finally {
      setBusy(false);
    }
  }

  // Changing language or area after an answer asks again, so the text and voice always match the choice.
  function changeLang(next: Lang) {
    setLang(next);
    if (result) void find(next, areaId);
  }
  function changeArea(next: string) {
    setAreaId(next);
    if (result) void find(lang, next);
  }

  const kindClass = result ? (result.status === "found" ? "ok" : "warn") : "";

  return (
    <section>
      <h1 lang={lang}>{ui.title}</h1>
      <p className="lead" lang={lang}>{ui.lead}</p>

      <div className="row">
        <label>
          भाषा / ಭಾಷೆ / Language
          <select value={lang} onChange={(e) => changeLang(e.target.value as Lang)}>
            {LANGS.map((l) => (
              <option key={l} value={l}>{LANG_LABELS[l]}</option>
            ))}
          </select>
        </label>
        <label lang={lang}>
          {ui.area}
          <select value={areaId} onChange={(e) => changeArea(e.target.value)}>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.name[lang]}{lang === "en" ? "" : ` / ${a.name.en}`}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="big" lang={lang}>
        {ui.question}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              void find();
            }
          }}
          rows={3}
          maxLength={1000}
          placeholder="Dindi 47 kuthe aahe?  /  ಹತ್ತಿರದ ಶೌಚಾಲಯ"
          aria-describedby="hint"
        />
      </label>
      <div id="hint"><DictationHint /></div>
      <button className="primary" onClick={() => find()} disabled={busy || !text.trim()} lang={lang}>
        {busy ? ui.finding : ui.find}
      </button>

      {error && <Notice kind="error">{error}</Notice>}

      {result && (
        <div ref={answerRef} className={`card answer ${kindClass}`} lang={result.lang} role="status">
          <p className="answer-text">{result.answer}</p>
          {result.status === "found" && result.minutesLeft !== undefined && (
            <p className="meta">{UI[result.lang].expires(result.minutesLeft)}</p>
          )}
          <div className="row">
            <button onClick={() => play(result.spoken, result.lang)} disabled={state === "loading"}>{UI[result.lang].play}</button>
            {(state === "playing" || state === "browser") && <button onClick={stop}>{UI[result.lang].stop}</button>}
            <span className="meta" aria-live="polite">{speakLabel(state, result.lang)}</span>
          </div>
          {result.status !== "found" && <p className="meta">{UI[result.lang].noGuess}</p>}
          {result.understoodBy === "fallback" && <p className="meta" lang="en">Question read by simple rules (AI unavailable).</p>}
        </div>
      )}

      {result?.helpPoint && (
        <div className="card help" lang={result.lang}><strong>{UI[result.lang].help}</strong><p>{result.helpPoint}</p></div>
      )}
      {!result && <Notice kind="info"><span lang={lang}>{ui.info}</span></Notice>}
    </section>
  );
}
