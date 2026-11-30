"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/domain/types";

const BCP47: Record<Lang, string> = { mr: "mr-IN", kn: "kn-IN", hi: "hi-IN", en: "en-IN" };

export type SpeakState = "idle" | "loading" | "playing" | "browser" | "blocked" | "no_voice";

async function browserVoiceFor(lang: Lang): Promise<SpeechSynthesisVoice | undefined> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;
  const synth = window.speechSynthesis;
  // Chrome loads voices asynchronously, so the first call can return an empty list.
  if (synth.getVoices().length === 0) {
    await new Promise<void>((resolve) => {
      const done = () => {
        synth.removeEventListener("voiceschanged", done);
        resolve();
      };
      synth.addEventListener("voiceschanged", done);
      setTimeout(done, 1000);
    });
  }
  const prefix = lang.toLowerCase();
  return synth.getVoices().find((v) => v.lang.toLowerCase().replace("_", "-").startsWith(prefix));
}

/**
 * Plays an answer with Sarvam audio, falling back to a browser voice only if one exists for that language
 * (an English voice reading Marathi or Kannada text is worse than silence). Text is always shown by the caller.
 */
export function useSpeak() {
  const [state, setState] = useState<SpeakState>("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Each play/stop bumps this, so a slow voice request that returns late never talks over a newer answer.
  const requestRef = useRef(0);

  const stop = useCallback(() => {
    requestRef.current++;
    audioRef.current?.pause();
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    setState("idle");
  }, []);

  useEffect(() => stop, [stop]);

  const play = useCallback(async (text: string, lang: Lang) => {
    const request = ++requestRef.current;
    audioRef.current?.pause();
    window.speechSynthesis?.cancel();
    setState("loading");

    let audioB64: string | null = null;
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, lang }),
      });
      audioB64 = ((await res.json()) as { audio?: string | null }).audio ?? null;
    } catch {
      audioB64 = null;
    }
    if (request !== requestRef.current) return;

    if (audioB64) {
      const audio = new Audio(`data:audio/wav;base64,${audioB64}`);
      audioRef.current = audio;
      audio.onended = () => setState("idle");
      try {
        await audio.play();
        if (request === requestRef.current) setState("playing");
      } catch {
        // Autoplay policy: the user must press Play.
        if (request === requestRef.current) setState("blocked");
      }
      return;
    }

    const voice = await browserVoiceFor(lang);
    if (request !== requestRef.current) return;
    if (!voice) {
      setState("no_voice");
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = BCP47[lang];
    u.onend = () => setState("idle");
    window.speechSynthesis.speak(u);
    setState("browser");
  }, []);

  return { state, play, stop };
}

export function speakLabel(state: SpeakState, lang: Lang = "en"): string {
  return state === "idle" ? "" : SPEAK_LABELS[state][lang];
}

const SPEAK_LABELS: Record<Exclude<SpeakState, "idle">, Record<Lang, string>> = {
  loading: { mr: "आवाज तयार होत आहे…", kn: "ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…", hi: "आवाज़ तैयार हो रही है…", en: "Preparing voice…" },
  playing: { mr: "ऐकवत आहे…", kn: "ಕೇಳಿಸಲಾಗುತ್ತಿದೆ…", hi: "सुना रहे हैं…", en: "Playing…" },
  browser: {
    mr: "या फोनच्या आवाजात ऐकवत आहे.",
    kn: "ಈ ಫೋನಿನ ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿಸಲಾಗುತ್ತಿದೆ.",
    hi: "इस फ़ोन की आवाज़ में सुना रहे हैं।",
    en: "Playing with this device's voice.",
  },
  blocked: { mr: "उत्तर ऐकण्यासाठी ▶ दाबा.", kn: "ಉತ್ತರ ಕೇಳಲು ▶ ಒತ್ತಿ.", hi: "जवाब सुनने के लिए ▶ दबाएँ।", en: "Press Play to hear the answer." },
  no_voice: {
    mr: "या फोनवर या भाषेचा आवाज नाही. कृपया मजकूर वाचा.",
    kn: "ಈ ಫೋನಿನಲ್ಲಿ ಈ ಭಾಷೆಯ ಧ್ವನಿ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಪಠ್ಯವನ್ನು ಓದಿ.",
    hi: "इस फ़ोन पर इस भाषा की आवाज़ नहीं है। कृपया लिखा हुआ पढ़ें।",
    en: "No voice for this language on this device. Please read the text.",
  },
};
