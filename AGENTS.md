<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Vani-Doot: AI-ready demo video production instructions

Produce a **real product demonstration**, not an animated pitch masquerading as one. The original idea is a phone-accessible voice messenger for Wari pilgrims; today's submission demonstrates its information workflow through a web interface.

## Start here: prompt to give the video-producing AI

Give the AI **this entire document**, not only the prompt below. Also provide access to the local application or authorised screen recordings.

```text
You are the video producer for Vani-Doot's hackathon submission.

Create and export the actual finished demo video, not just a script,
storyboard, list of ideas or instructions for someone else.

Read this entire production brief. Follow its six-scene sequence.
Use real app footage, the app's real spoken responses, original title
cards, a calm English narrator, and readable English subtitles.
Target 172 seconds; never exceed 180 seconds.

You may generate the title cards, diagrams, narration and transitions.
Do not generate imitation app screens, invent results, or fake dictation.
If genuine Wispr Flow footage is unavailable, proceed with automated
typed input and its visible disclosure. Adjust the narration accordingly.

Capture the application locally if browser and shell tools are available.
Otherwise edit supplied real recordings. If neither is available, ask
for the recordings; do not present a screenshot montage as an end-to-end
product demonstration.

Keep API keys private. Do not alter the application to force outcomes.
Do not upload to YouTube without the owner's separate approval.

Deliver Vani-Doot-Demo.mp4, subtitles.srt, thumbnail.png,
youtube-upload.txt, and validation.txt. Verify the exported MP4's
duration, audio, readable captions and complete product journey.
Return the actual file locations and clearly identify any unfinished item.
```

### Default decisions: proceed without asking about every detail

- **Style:** clean product demo, warm saffron accents, no cinematic stock-footage montage.
- **Narration:** neutral, calm Indian-English voice; use the scripts in section 4.
- **Input:** genuine dictation if supplied; otherwise automated typing with disclosure.
- **Output voice:** the application's recorded Kannada and English answers, not a replacement narrator.
- **Music:** none. This avoids distracting from speech and removes licensing ambiguity.
- **Upload:** prepare the files and upload text; leave publication to the owner.
- **Output folder:** an owner-approved folder outside the source repository, for example `D:\Practice\Hackathon\demo-output`.

Only ask when a required capability, recording, authorisation or privately configured provider is missing. Do not ask the owner to paste a secret into chat. If a genuine video-generation blocker remains, state it explicitly; a storyboard is not a completed MP4.

| Deliverable | Requirement |
| --- | --- |
| Final video | Target **2:52**; hard limit **3:00**. Keep a few seconds of margin. |
| Format | 1920×1080, 30 fps, MP4 with H.264 video and AAC audio |
| Submission | YouTube, Public or Unlisted; verify playback while signed out |
| Main proof | A new camp update is entered, reviewed, published, queried in another language and heard aloud; genuine dictation is shown when available |
| Trust proof | An unpublished draft stays unavailable; an expired update produces no current destination |
| Secondary proof | A volunteer correction changes the toilet conditions returned to pilgrims |
| Context | [Pitch slides](PITCH.md) · [Pitch PDF](Vani-Doot-Pitch.pdf) · [README](../README.md) |
| Links | https://github.com/RK-001/vani-doot · https://vani-doot.netlify.app |

## 1. What judges should remember

> **One leader's update becomes many pilgrims' spoken answers.**

The destination moves; the pilgrim may know a Dindi number without knowing its current camp landmark. Vani-Doot connects a leader's update to a language-accessible answer, with human review, source attribution and expiry.

Keep three distinctions clear:

- **Vision:** phone access, including feature phones, when a call can connect.
- **Built:** Wispr Flow dictation into web text boxes; Sarvam-assisted fields and spoken answers; confirmed-record lookup.
- **Not proved:** phone connectivity, offline operation, native-speaker accuracy, real reunions or pilot impact.

Do not frame this as a generic chatbot or a replacement for help-desk volunteers. The contribution is the **source → review → publication → lookup** workflow.

## 2. Production rules

1. **Record locally.** Netlify's in-memory server instances can disagree. Do not use the live site for the publish-to-lookup proof or silently alternate between local and live records. Caption the recording **"Local prototype · sample data"**.
2. **Actual dictation is preferred.** Show genuine Wispr Flow use and the resulting text. Do not animate a microphone overlay or splice synthetic speech onto pasted text to imply real recognition.
3. **Automated typing is an acceptable production path.** Visibly label it **"Typed input shown; Wispr Flow dictation is supported."** Narrate "enters" rather than "dictates". That take demonstrates the application workflow, **not** Wispr recognition. Proceed with this path if genuine footage is unavailable; an actual dictation clip can strengthen it later.
4. **Use the application's actual audio.** Capture system/tab audio; never dub an independently generated answer over the UI. Narration must not overlap dictation or app speech.
5. **Preserve the evidence.** Keep submission, review, confirmation, result and error states visible. Trim waiting with a visible cut, never describe an edited sequence as real-time latency. Do not manufacture an AI mistake for a correction scene.
6. **No secrets or personal data on screen.** Hide terminals, environment files, provider dashboards, notifications, browser account details and unrelated tabs. Use only sample data; do not upload the owner's key to another service.
7. Use original diagrams, supplied screenshots and licensed narration/music. No voice cloning. Prefer no music during product scenes.
8. Transcribe the **actual** spoken answer into English subtitles. Split long captions into short, readable chunks; do not cover the answer, confirmer or help-point card.
9. Say **"help point for the selected halt area"**, not "nearest". Say **"human-confirmed report"**, not independently verified or guaranteed safe.
10. Publishing a YouTube video and changing account visibility require the owner's approval. Creating the video does not itself authorise an upload.

## 3. Prepare off camera

Use the owner's existing checkout if available. Otherwise:

```powershell
git clone https://github.com/RK-001/vani-doot.git
Set-Location vani-doot
npm.cmd ci
# Owner configures .env.local privately. Never display or transmit its contents.
npm.cmd run build
npm.cmd run start
```

On macOS/Linux use `npm` instead of `npm.cmd`. The default address is `http://localhost:3000`; if occupied, use `npm.cmd run start -- -p 3100` and substitute that port everywhere. Do not kill unrelated processes.

In a second terminal, off camera:

```powershell
npm.cmd run smoke -- http://localhost:3000
```

The smoke check resets records. **Never run it between recorded scenes.**

### Browser and audio preflight

- Use one local server process throughout. Do not rebuild, restart or reset it mid-journey.
- Clean browser window, notifications off, no bookmarks or account details. Fit a readable page into a 1080p recording; zoom about 110–125% if needed.
- For genuine dictation footage, keep Wispr Flow available and use window/screen capture: tab-only capture may miss the overlay. An automated typed-input take does not require Wispr Flow to be running.
- Open `/operator`: the key-configured notice is only a configuration check, **not proof of a successful AI request**. Confirm **AI failure: off** and clock offset **0**.
- Rehearse extraction and a spoken answer. If fallback warnings appear, resolve them or disclose fallback use; do not claim a Sarvam result.
- Capture a short sample, listen to it and check both dictation and system audio. Reading the device-volume setting is not enough.
- Measure the **full Kannada camp answer and full English expired answer**. Use those actual durations in the edit; do not assume a ten-second response.
- After rehearsal, **Reset demo data**, then check clock offset **0**. Camp 12 is seeded; **camp 47 is not**.
- Prepare two tabs: `/leader` and `/pilgrim`. Explicitly choose language and halt area after each navigation. The selections are not persisted across pages.

### Scope of the take

The full multilingual review is long. Show the landmark and directions clearly, then a brief scroll to timing and publication. Do not rush through every field.

Priorities if time is tight:

1. Genuine leader dictation, visible human review, publication and the full Kannada answer.
2. Expired answer with its spoken help point.
3. Unpublished-draft check.
4. Toilet correction, shown briefly.

Cut extra introductions, repeated narration and additional language-switch playback first. Never speed up the spoken answer or stretch beyond three minutes.

## 4. Edit timeline: target 2:52

The timings below are **edit budgets**, not performance claims. The narration script is deliberately short. Record each scene, measure its speech, then adjust the silent UI beats within the overall limit.

| Time | Scene | Evidence |
| --- | --- | --- |
| 0:00–0:12 | Moving destination | One story card, not a long montage |
| 0:12–0:55 | Leader: draft to publication | Dictation or disclosed typing, fields, unpublished check, confirmation |
| 0:55–1:33 | Pilgrim: Kannada answer | Same new record, actual spoken output |
| 1:33–2:00 | Toilet correction | Changed conditions and changed lookup |
| 2:00–2:29 | Expired camp | Clock simulation labelled; refusal and human help |
| 2:29–2:52 | Vision, limits and ask | Working web engine now; phone access next |

### Scene 1 — Moving destination

Card: **"I know my Dindi number. Where are they camped now?"**

Add **"Illustrative Wari scenario"**. Use a simple original diagram or text card; do not imply stock footage is a real user interview.

**VO:** "During the Wari, a pilgrim may know their Dindi number but not today's camp landmark. Vani-Doot turns a leader's update into a spoken answer."

Show the name and theme in a small footer. The first product action starts at about 0:12.

### Scene 2 — Leader: unpublished draft to confirmed record

1. In `/leader`, choose **47 · Sant Namdev Dindi**; enter public demo PIN **4747**.
2. Click the **Camp update** box. Use genuine Wispr Flow dictation, or type the following with the automated-input disclosure:

   ```text
   दिंडी ४७ विठ्ठल मंदिरात थांबली आहे, एसटी स्टँडच्या मागे, संध्याकाळी सहा वाजेपर्यंत इथेच आहोत
   ```

   Translation: "Dindi 47 has stopped at the Vitthal temple, behind the ST stand. We are here until six in the evening."

3. Press **Understand**. Wait for **Review before publishing**; retain any visible uncertainty notice.
4. Show **What you said** and the draft fields. Expected meanings—not exact strings:

   | Field | Expected meaning |
   | --- | --- |
   | Landmark | Vitthal temple |
   | Directions | Behind the ST stand |
   | Timing | Until 6 pm |

   Four language versions are proposed. Check the versions the recorder understands; do not claim one leader has validated languages they cannot read. Use a fluent reviewer for any narrated translation claim.

5. Before publishing, switch to the prepared pilgrim tab: **English**, **Wakhari**, question **Dindi 47**. Press **Find**. Hold the **no confirmed update** result briefly. Caption **"A draft is not a public camp update."** If app speech starts, finish or cut that segment before narration resumes.
6. Return to the still-open leader draft. Correct an actual error if present; otherwise visibly review it without inventing one. Press **Confirm & publish** and hold the green publication notice.

**VO, only over silent review/navigation:** "This is a new update for Dindi 47, not a seeded answer. Wispr Flow captures Marathi. Sarvam proposes fields; the leader reviews them. A draft stays unavailable until confirmation."

**Typed-input take:** replace "Wispr Flow captures Marathi" with "Typed input is shown here" and keep the disclosure from section 2 visible.

### Scene 3 — Pilgrim: same record, another language

1. Return to `/pilgrim`. Explicitly select **ಕನ್ನಡ** and **ವಾಖರಿ / Wakhari**.
2. Dictate, or enter with the typed-input disclosure:

   ```text
   ದಿಂಡಿ ನಲವತ್ತೇಳು ಎಲ್ಲಿದೆ?
   ```

   Translation: "Where is Dindi forty-seven?"

   For automated production, enter this text transparently. Do not present a text-entry test as speech-recognition validation. Use a genuine fluent-speaker clip if one has been supplied.

3. Press **ಹುಡುಕಿ**. Wait for the answer and audio. If autoplay is blocked, press **▶ ಆಲಿಸಿ**; that is normal browser behavior.
4. **Play the full Kannada camp answer with no narration.** Keep the landmark, directions, timing and **Ramesh Patil** attribution visible. The update age may be "just now" or a number of minutes; subtitles must match the actual result.
5. Do not add a Marathi replay to the primary edit; it consumes time without proving a new workflow.

Expected meaning: "Dindi 47 is at the Vitthal temple, behind the ST stand, until 6 pm. Confirmed by Ramesh Patil [actual update age]."

**VO, before or after—not during—the answer:** "A Kannada question retrieves that published update. Sarvam speaks the result. The sentence uses a fixed template and human-approved fields, rather than inventing a destination during lookup."

**Visible distinction:** number words exercise AI interpretation; script digits also have a deterministic parser. Do not claim the parser independently validates all Indic number words.

### Scene 4 — A toilet report changes

1. In `/volunteer`, choose **Wakhari**; keep sample name **Volunteer Meena**.
2. Enter this report; genuine Roman-script Marathi dictation is preferable:

   ```text
   Bus stand javal sandas ghan aahe, pani nahi, darala kadi nahi
   ```

   Translation: "The toilets near the bus stand are dirty, with no water and no latch on the door."

3. Press **Understand**. Show **Dirty**, **Not available**, **No** for cleanliness, water and privacy.
4. Check every notes field. Remove any unsupported assertion, such as an invented queue condition. Keep genuine review edits; never add a mistake to stage a correction.
5. Under **This report is**, choose **A correction of: Toilets near the bus stand (Volunteer Meena)**. Press **Confirm & publish**.
6. Open `/pilgrim`, explicitly select **English** and **Wakhari**, enter **toilet**, and press **Find**. Show the returned **dirty / water not available / privacy no** conditions; the earlier clean report must not appear.

The primary edit can use the result card with captions rather than another full voice playback. Stop or cut app audio before narration resumes.

**VO, during silent review only:** "The same workflow handles toilet conditions. A volunteer correction replaces the earlier report. This demo role is open; a pilot would authenticate designated reporters."

If this scene cannot fit, shorten the dictation footage with a labelled cut. Preserve the changed conditions, correction selection, publication notice and changed lookup.

### Scene 5 — The system refuses an expired destination

1. `/operator`: press **Clock +30 min** twice, waiting for the displayed offset to update after each press.
2. Caption **"Demo clock advanced by 60 minutes"**. This is a simulated clock, not an actual hour of elapsed recording.
3. In `/pilgrim`, explicitly select **English**, **Wakhari**, question **Dindi 47**; press **Find**.
4. The answer must be expired, with **no current location** given.
5. **Play the full English refusal and help-point line.** Keep the human-help card in frame.

Expected wording:

> "The last update for Dindi 47 is over an hour old, so its current location cannot be given. For help: Wakhari palkhi ground help point (blue signboard)."

**VO before the playback:** "After expiry, the system refuses a destination and offers human help."

The one-hour window is a prototype policy, not a guarantee of accuracy during that hour. The help point is selected by halt area, not distance or GPS.

### Scene 6 — The ambition, with an honest boundary

Closing card:

**Built:** web workflow · reviewed records · spoken answers  
**Next:** phone callback access · assisted pilot with 10 Dindis  
**Seeking:** leaders, a help-point organiser and language reviewers

Then show:

- **https://github.com/RK-001/vani-doot**
- **https://vani-doot.netlify.app — best-effort prototype**
- **Local recording · sample data**

**VO:** "The original ambition is a voice line reachable from a feature phone. Today is a working web prototype with sample data. Next: shared storage, authenticated reporters and an assisted ten-Dindi pilot. Phone access remains to be built."

Finish on the name and links for at least three seconds. Do not claim achieved reunion time savings, partners or user traction.

## 5. Captions and presentation

### Translation guide

These translations are guides; final subtitles follow the **recorded** output.

| Segment | English caption |
| --- | --- |
| Marathi leader message | Dindi 47 is at the Vitthal temple, behind the ST stand, until 6 pm. |
| Kannada question | Where is Dindi forty-seven? |
| Kannada answer | Dindi 47 is at the Vitthal temple. Behind the ST stand. Until 6 pm. Confirmed by Ramesh Patil [actual age]. |
| Roman-script Marathi report | The bus stand toilets are dirty. No water. No latch on the door. |
| English toilet result | Reported conditions: dirty; water unavailable; privacy no. |
| Expired result | No current destination is given. Help point for the selected halt area. |

- Prefer two-line subtitles, about **42 characters per line**; split long answers across sequential captions.
- Aim for captions on screen long enough to read; inspect at **720p**, not only on a large monitor.
- Preserve the app's actual Indic script. Do not replace the UI with a mock-up.
- A small **"Wispr Flow → reviewed fields → spoken answer"** caption can explain the workflow without another architecture slide.
- A real uncertainty warning is useful evidence. "The AI is never wrong" is not the story.

## 6. AI execution workflow: capture → generate → assemble → verify

### Step A — Select a feasible production method

| Available tools/assets | Method |
| --- | --- |
| Browser automation, local app, shell and media renderer | Capture the six scenes with Playwright or an equivalent recorder; assemble with FFmpeg, a programmatic editor or a video-generation tool that accepts real footage |
| Supplied real recordings with audio, plus an editing tool | Edit those recordings; generate only cards, narration, captions and transitions |
| Real screenshots only | Generate a clearly labelled **screenshot walkthrough**, not the required end-to-end proof. Request missing recordings before treating the submission video as complete |
| A text-only AI with no media export | Return the exact missing capability and needed inputs. Do not claim a video was generated |

The first two methods can produce the finished submission. **Do not spend the whole task rewriting this brief.**

### Step B — Capture a reproducible product run

1. Start and check the local app as described in section 3.
2. Record at 1920×1080, or capture at a readable viewport and letterbox it without stretching.
3. Follow section 4 in order. Keep the **same server state** across scenes 2–5.
4. In automated capture, enter text with browser input actions, press the real buttons, and wait for the real response cards. Do not inject fabricated fields or alter the DOM to invent a successful result.
5. Preserve the leader page in a separate tab while checking the unpublished draft. Returning by navigation would lose the unsaved client-side draft.
6. Set the language and area explicitly after navigation. Wait for the clock to update after each increment.
7. Record scene boundaries and important events: submission, publication, answer visible, playback start and playback end.
8. Save the unedited capture separately from the edited clips. Never reset until the complete journey has been captured.

Playwright browser video normally has no system audio. Use the capture method in Step C in that case.

### Step C — Save the actual application speech

Attach response listeners **before** the recorded UI actions. Associate each request with its scene when the request starts, so a delayed response cannot be assigned to the next scene.

Save the actual responses from that run:

| Endpoint | Capture | Purpose |
| --- | --- | --- |
| `/api/query` | `answer`, `spoken`, `lang`, `status`, plus the original query and scene identifier | Exact answer text, captions and evidence |
| `/api/tts` | Request `text` and `lang`; response `audio` and `source`; playback timing | Exact speech corresponding to the visible answer |

For each speech segment:

1. Match the TTS request's **text and language** to the query response's `spoken` and `lang`, not just to the most recent response.
2. When `audio` is present, decode its base64 into a WAV file. In Node.js:

   ```javascript
   // ttsResponse is the real /api/tts JSON captured during this scene.
   await fs.writeFile(audioPath, Buffer.from(ttsResponse.audio, "base64"));
   ```

3. Keep the **full Kannada camp answer** and the **full English expired answer with help point**. Measure both WAV durations before arranging the timeline.
4. Place the WAV at the recorded playback beat. Hold the actual result frame if needed so the complete answer stays visible.
5. Add **"App-generated audio captured from this run; playback assembled in editing."** where audio has been reassembled.
6. If TTS returns no audio, resolve the missing provider/voice or capture the real browser fallback. Do not dub a different voice and call it Sarvam.

Do not run a new query later merely to obtain speech; timestamps, fields and record state could change. Do not send an arbitrary narration paragraph to `/api/tts`: that endpoint only voices answers produced by the application.

### Step D — Generate the presentation layer

- **Cards:** create original text/vector cards, using warm background `#fffaf2`, saffron `#c2410c`, dark text `#1d1a16`, generous spacing and large headings.
- **Narration:** generate the six English VO passages from section 4 with a generic, licensed voice. For a typed-input take, apply the specified wording change before synthesis.
- **Subtitles:** produce a time-aligned SRT from the actual narration and recorded app answers. Use the translation guide as meaning guidance, not as a replacement transcript.
- **Transitions:** short cuts or fades, about 0.2–0.4 seconds. No spinning logos, dramatic zooms or decorative animations over evidence.
- **Thumbnail:** 1280×720 PNG with **"Vani-Doot"** and **"Find your Dindi. Hear the update."**, plus a real app crop.

The existing screenshots in [pitch/](pitch/) can support cards or the thumbnail:

- [leader-review.png](pitch/leader-review.png)
- [pilgrim-answers.png](pitch/pilgrim-answers.png)
- [volunteer-review.png](pitch/volunteer-review.png)

These assets supplement real recordings; they do not prove button clicks or speech recognition. Generative video tools must not redraw the UI or invent Marathi/Kannada text.

### Step E — Assemble a concrete timeline

Create a renderable timeline rather than vaguely asking for a "professional video". For every segment record:

- Scene identifier and real source footage.
- Final start time and duration.
- Trim points and any held result frame.
- Narration file and offset.
- App-audio file and offset.
- Caption/disclosure text with start and end times.

Use the six budgets from section 4 as the starting point. At 172 seconds and 30 fps, the target is **5,160 frames**. Adjust cuts to actual media durations; never truncate required app speech to satisfy an assumed timing.

**Audio rule:** narration and app speech must occupy different intervals. A scene must contain silence if neither is speaking; no music is required.

For FFmpeg-based assembly:

1. Render each scene with identical dimensions, frame rate and codec settings.
2. Give each scene a complete audio track, inserting silence where necessary.
3. Concatenate the scene files, then burn in the final SRT and export.

Example concatenation list:

```text
file 'scene01.mp4'
file 'scene02.mp4'
file 'scene03.mp4'
file 'scene04.mp4'
file 'scene05.mp4'
file 'scene06.mp4'
```

Run from the output folder. The example assumes the scenes are already 1920×1080, 30 fps, with matching audio/video formats:

```powershell
ffmpeg -f concat -safe 0 -i scenes.txt -c copy assembled.mp4
ffmpeg -i assembled.mp4 -vf "subtitles=subtitles.srt" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart Vani-Doot-Demo.mp4
```

Use an equivalent renderer if FFmpeg is unavailable. Resolve missing fonts or subtitle-renderer support rather than exporting unreadable Indic text. Keep the original app footage unchanged; captions are a separate presentation layer.

### Step F — Verify the exported file, not just the timeline

Use the actual media metadata:

```powershell
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 .\Vani-Doot-Demo.mp4
```

Also check the streams and decode the full file:

```powershell
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate -of json .\Vani-Doot-Demo.mp4
ffmpeg -v error -i .\Vani-Doot-Demo.mp4 -f null -
```

If these tools are unavailable, inspect the exported file in the editor/player. **Reject an export over 180 seconds**, missing an audio stream, or containing a clipped required answer.

Listen to the Kannada and expired-answer sections, inspect every scene boundary and read the captions at 720p. A successful render command does not prove audible speech or legible text.

At 135–150 words/minute, the VO script leaves room for app speech. If media runs longer than the budget, shorten optional narration and decorative transitions—not the required proof.

### Step G — Deliver the actual files

The final delivery must include:

```text
demo-output/
  Vani-Doot-Demo.mp4   Finished, captioned video
  subtitles.srt       Editable captions matching the final edit
  thumbnail.png       1280×720 YouTube thumbnail
  youtube-upload.txt  Title, description and actual chapter timestamps
  validation.txt      Duration, codecs, dimensions, audio checks and known limitations
```

Keep raw footage, WAVs and rendering scripts in a separate working subfolder if useful. In `validation.txt`, state whether input was genuinely dictated or typed and whether app audio was captured directly or reassembled from that run.

Return links or paths to the actual deliverables. Do not mark an absent file complete. YouTube upload remains a separate owner-approved step.

## 7. Troubleshooting without falsifying the demo

| Symptom | Action |
| --- | --- |
| No update for 47 after publication | Check same local process and no reset/restart. Redo the leader journey; do not substitute seed 12. |
| Fields contain fallback warnings | Check key configuration and AI-failure toggle; verify a successful provider response. |
| Number-word query is wrong | Repeat with a fluent speaker or use `ದಿಂಡಿ ೪೭ ಎಲ್ಲಿದೆ?`; caption "Kannada digits used in this take" and drop number-word claims. |
| Unsupported text in a draft | Correct before publication, including translated notes; retain the review moment. |
| Voice blocked | Wait for preparation, then press Play. Confirm recording captures the sound. |
| Rate limit or wrong-PIN lockout | Reset only before a new full take. Resetting destroys published demo records. |
| Page returns to Marathi after navigation | Choose the language explicitly; the app does not retain selections across pages. |
| Clock shows only +30 after two clicks | Wait for each response before the next click. Confirm +60 before expiry lookup. |
| Recorded speech differs from subtitles | Update subtitles to the actual output; never repair evidence by dubbing a different result. |

## 8. Export and submission gate

- [ ] Actual file duration is ≤180 seconds; preferred 165–175 seconds.
- [ ] The core journey uses **new Dindi 47 data**, not only an already-seeded answer.
- [ ] Review and confirmation are visible; the pre-publication lookup shows no confirmed update.
- [ ] The full Kannada answer is audible, with correct English subtitles.
- [ ] Expiry is explicitly simulated; the refusal and selected-area help point are audible.
- [ ] Toilet correction and changed lookup are visible if that scene is retained.
- [ ] Genuine Wispr dictation is shown, or typed input is disclosed and VO adjusted.
- [ ] No keys, private notifications, account details or unapproved personal footage.
- [ ] Sample data, local recording, open demo roles and unbuilt phone access are not disguised.
- [ ] Final file plays at 720p with readable text and audible speech.
- [ ] Owner approves upload; YouTube link works while signed out.
- [ ] Final YouTube link replaces the placeholder in the README and closing slide; regenerate the pitch PDF.

## 9. Upload copy

**Title:** `Vani-Doot | One leader's update, many pilgrims' spoken answers | Wari prototype`

**Visibility:** Public or Unlisted, after owner approval.

**Description template** — adjust the first sentence if input was typed:

```text
Vani-Doot is a voice-first prototype for the Pandharpur Wari. A leader dictates a camp update with Wispr Flow, reviews Sarvam-assisted fields and publishes it. A pilgrim asks in Kannada and hears the confirmed information. The demo also shows toilet-report correction and an expired-update refusal.

The original vision is phone-accessible voice assistance, including feature phones. Phone calls are not implemented in this submission. The web prototype is recorded locally with sample data; the live site's in-memory state is best effort.

Theme: Public infrastructure and civic services
Code: https://github.com/RK-001/vani-doot
Web prototype: https://vani-doot.netlify.app

0:00 A moving destination
0:12 Leader: draft to publication
0:55 Pilgrim: Kannada spoken answer
1:33 Toilet-report correction
2:00 Expiry and human help
2:29 Vision and pilot plan

Chapters reflect the target edit. Update them to the final video.
Informational assistance, not an emergency service. No field-impact or network-reliability claim.
```

After upload: put the real link into the README's video row and the closing slide in [PITCH.md](PITCH.md). Export again using the README's **Pitch deck** command. Confirm there are no unfinished placeholders in the submitted PDF.
