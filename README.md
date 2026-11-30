# Vani-Doot (वाणी-दूत): voice help for Wari pilgrims

A pilgrim separated from their Dindi in an unfamiliar halt village doesn't need a map. They need one sentence in their own language:
*"Dindi 47 is at the Maruti temple behind the school, confirmed by Ramesh Patil 12 minutes ago."*

Vani-Doot is a voice-first web prototype that carries a **Dindi leader's confirmed update** and a **volunteer's verified toilet report** to any pilgrim who asks, **spoken in Marathi, Kannada, Hindi or English**.

Theme: **Public infrastructure and civic services.**

| | |
| --- | --- |
| Live demo | https://vani-doot.netlify.app (best effort, see [Known limits](#known-limits)) |
| Demo video | *YouTube link* |
| Pitch deck | [docs/Vani-Doot-Pitch.pdf](docs/Vani-Doot-Pitch.pdf) (source: [docs/PITCH.md](docs/PITCH.md)) |

The long-term vision is a **phone-accessible voice line**, including feature phones when a call can connect. That channel is not implemented. This repository demonstrates the information engine (dictated updates, human confirmation, deterministic lookup and spoken answers) through a web interface.

## The flow

| Role | Speaks (Wispr Flow) | What happens |
| --- | --- | --- |
| Dindi leader (registered, PIN) | "Dindi 47 Maruti mandir, shalechya mage, sandhyakali saha paryant" | AI proposes landmark, directions and timing in 4 languages. The leader **checks, edits and confirms**, and only then is it published. Any language version written in the wrong script is highlighted. |
| Volunteer | "Bus stand toilets clean, water available, doors have latches" | AI proposes location, cleanliness, water, privacy and notes. The volunteer confirms, or publishes a correction of an earlier report. |
| Pilgrim | "ದಿಂಡಿ ೪೭ ಎಲ್ಲಿದೆ?" or "शौचालय कुठे आहे?" | The app works out the question, looks up **confirmed, unexpired** records and **speaks** the answer (Sarvam Bulbul). |

Voice input comes from [Wispr Flow](https://wisprflow.ai) dictating into the large text boxes, and typing always works too. The app has no microphone code of its own.

## Honest by design

- **The AI never writes a pilgrim's answer.** It only proposes fields that a human confirms, and it classifies the pilgrim's question. Answers are fixed sentence templates filled with confirmed records ([lib/domain/answers.ts](lib/domain/answers.ts)).
- Answers with a confirmed record say **who confirmed it and when**. Information **expires after 1 hour**, and a newer update replaces the old one. The expiry window is a prototype policy, not a guarantee that conditions cannot change sooner.
- Unregistered Dindi, no update, expired data or an unclear question gives an explicit uncertainty response plus the **help point for the selected halt area**, both shown and spoken. There is no GPS-based nearest-help-point lookup.
- If the AI and a plain parser disagree on a Dindi number, the app **asks** instead of guessing. A stray number ("lost 2 hours ago") is never taken as a Dindi number without the AI checking the sentence.
- If a leader or volunteer leaves one language blank, pilgrims hear the nearest confirmed version (Marathi ↔ Hindi, then English) rather than a sentence with a gap.
- Camp publication checks the Dindi's demo PIN, and repeated wrong PINs lock out for a minute. The sample PINs are public, not production authentication. No GPS location, phone number or pilgrim account is required; recent query text is logged in memory, and AI requests are sent to the configured provider.
- The speech endpoint only voices answers this server has just produced, so a public deployment cannot be used as a free text-to-speech service on your Sarvam credit.

## Run it (no keys needed)

Requires Node.js 22.12 or later (Next.js 16 and Vitest 5).

```bash
npm install
npm run dev        # http://localhost:3000
```

Without a key, extraction falls back to copying your text into the review form, simple rules understand pilgrim questions, and answers are spoken with the device's voice where one exists for the language. The text is always shown.

### Full AI and voice (optional)

```bash
cp .env.example .env.local   # Windows: copy .env.example .env.local
# then set SARVAM_API_KEY in .env.local
```

| Variable | Purpose |
| --- | --- |
| `SARVAM_API_KEY` | [Sarvam AI](https://dashboard.sarvam.ai) key for extraction, question understanding (`sarvam-105b-conversations`) and speech (`bulbul:v3`) |
| `SARVAM_LLM_MODEL`, `SARVAM_TTS_MODEL`, `SARVAM_TTS_SPEAKER` | Optional overrides |

## Demo walkthrough

1. **Operator** (`/operator`): see the registered leaders and demo PINs (Dindi 47 → PIN `4747`), reset data, move the clock forward, or simulate an AI failure.
2. **Leader** (`/leader`): choose Dindi 47, enter the PIN, dictate the camp, press **Understand**, review all 4 languages, then **Confirm & publish**.
3. **Pilgrim** (`/pilgrim`): choose Kannada (the whole pilgrim screen switches language), dictate "ದಿಂಡಿ 47 ಎಲ್ಲಿದೆ", and hear and read the answer. Switching the language after an answer asks again in the new language.
4. **Volunteer** (`/volunteer`): dictate a toilet report and publish it, or mark it as a correction of an existing one.
5. **Operator** → *Clock +30 min* twice: the pilgrim now hears that the information is over an hour old, plus the help point.

In every dictation box, **Ctrl+Enter** (⌘+Enter on a Mac) submits the message. Review, language selection and publication still require interaction. *Reset demo data* also clears rate limits and PIN lockouts. Run `npm run smoke` before recording, not between scenes: it resets the published records.

## What is real and what is simulated

| Real in this prototype | Simulated or out of scope |
| --- | --- |
| Voice dictation (Wispr Flow) in all three roles | All people, Dindis, places and PINs are **sample data** |
| AI extraction and 4-language drafts with human confirmation | Data is held in memory and resets when the server restarts |
| Deterministic lookup, 1-hour expiry, corrections and replacement | Leader PIN is demo auth, and volunteers are not signed in |
| Spoken answers (Sarvam Bulbul), with a browser voice as fallback | No phone calls, IVR, offline mode or GPS |

## Project layout

```
app/            pages (pilgrim, leader, volunteer, operator) and API routes
  api/extract   AI field extraction for leaders and volunteers (PIN-checked for leaders)
  api/query     pilgrim question → intent → deterministic answer
  api/publish   confirmed camp updates and toilet reports
  api/tts       Sarvam text-to-speech (cached)
  api/state     live reference data; api/operator for demo controls
lib/domain/     pure logic: numbers, lookup, expiry, answer templates (unit-tested)
lib/providers/  Sarvam client, prompts, lenient AI-output schemas, rule fallbacks
lib/store/      in-memory store behind a small interface
data/seed.ts    sample Dindis, leaders, halt areas and help points
docs/SPEC.md    original product specification (written before the build)
docs/PITCH.md   pitch deck as Marp slides (exported to docs/Vani-Doot-Pitch.pdf)
docs/DEMO-VIDEO.md  step-by-step brief for recording the demo video
scripts/smoke.mjs  end-to-end API check used locally and in CI
```

## Checks

```bash
npm test          # unit tests (domain logic, parsing, corrections)
npm run lint
npm run build
npm run smoke     # end-to-end check of every flow against a running server (npm run start first)
```

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs all four on every push and pull request, without a Sarvam key, so CI also proves the keyless fallbacks work.

## Known limits

- With a Sarvam key, sample Marathi, Roman-script Marathi, Kannada and number-word phrases have been exercised. Drafts can contain unsupported details and require review; these checks are not a language-accuracy or latency benchmark. Real pilgrims' accents and noisy dictation are still untested.
- The Marathi, Kannada and Hindi answer templates and pilgrim-screen labels should be reviewed by native speakers before a field pilot.
- Spoken number words (e.g. "सत्तेचाळीस", "ನಲವತ್ತೇಳು") are understood by the AI only; the plain-text cross-check covers digits in all three scripts and English number words. The answer always repeats the Dindi number so the pilgrim can catch a mistake.
- The operator page is unprotected. Disable or protect it before any public deployment.
- **The live link is best effort.** Data is held in server memory, and Netlify can run several server instances at once, each with its own copy. On the live site, a just-published update or a demo clock change can therefore be missing from the next request. For a reliable recording, run locally (`npm run build` then `npm run start`), following [docs/DEMO-VIDEO.md](docs/DEMO-VIDEO.md). Shared durable storage is required before a field pilot.

## Pitch deck

The deck is written as [Marp](https://marp.app) slides in [docs/PITCH.md](docs/PITCH.md). To re-export the PDF after editing:

```bash
cd docs
npx @marp-team/marp-cli PITCH.md --allow-local-files --pdf -o Vani-Doot-Pitch.pdf
```
