# Vani-Doot: Product and Build Specification

> Original product specification, written before the build. For what was actually built, how to run it and what is real versus simulated, see the [README](../README.md).

## Status and purpose

Planning document for a proposed Pandharpur Wari hackathon prototype. Nothing described here is implemented or field-validated yet. This specification is for a developer building a demonstrable first version; a real phone service and a live Wari deployment are separate future work.

## Why build it

The project comes from the founder's experience in Pandharpur helping pilgrims find Dindi camps and other essentials. In an unfamiliar halt village, knowing a Dindi's name does not necessarily reveal its current camp. Mobile internet can be unreliable, and ordinary calls can fail under crowd-related network congestion. Women may also struggle to find toilets with water and privacy without losing their group.

Vani-Doot aims to make recent, locally verified information understandable through speech in a pilgrim's language. Its first use cases are finding the current Dindi camp and checking nearby toilet conditions. It cannot create facilities, restore network coverage, or replace volunteers, police, and local help points.

## Decisions already made

- Audience for this document: developers. Deliverable: a web simulation, not a production IVR or a claim that live calls work.
- First demo includes both the Dindi camp finder and toilet inquiry flows.
- Demo supports microphone input **and** a typed fallback; show the same result in text and, where available, spoken audio.
- Leader records or simulates a camp message; AI extracts a proposed location/landmark; the leader checks and confirms it before publishing.
- Pilgrim enters or says a Dindi number, then receives the latest confirmed update.
- Toilet reports come from designated volunteers, not unverified public submissions. Pilgrims can ask for recent reports.
- Languages to support or simulate: Marathi, Marathi-Hindi code-mixed speech, and Kannada. Actual speech-recognition quality in each remains unverified.
- There is no technical offline/call fallback in this version. Manual help points remain an essential alternative.
- Preferred stack: Next.js and TypeScript. Keep speech and AI provider choices interchangeable.

## Users and jobs

| User | Job in the demo |
| --- | --- |
| Separated pilgrim | Identify their Dindi and understand its latest confirmed camp landmark without a map. |
| Woman pilgrim | Ask about a nearby toilet and hear what a designated volunteer recently verified. |
| Dindi leader or driver | Post and correct one camp update for the group. |
| Designated volunteer | Submit a time-stamped toilet report and correct an inaccurate report. |
| Demo operator | Switch roles, seed example Dindis and reports, and show failure states. |

## End-to-end demo flows

### Camp update and lookup

1. A leader selects a Dindi and records a short message or enters its spoken equivalent: camp landmark, directions, and any relevant timing.
2. The system proposes structured fields from the message. Display the original message alongside the proposed fields so the leader can spot recognition errors, code-mixing mistakes, and self-corrections.
3. The leader edits and confirms the fields. Only the confirmed version is published; store its timestamp and association with the Dindi. A replacement update supersedes the older one without presenting the older location as current.
4. A pilgrim chooses a language and speaks or types a Dindi number. The simulator finds the latest confirmed update and presents a concise answer with landmark and update time. Offer playback when supported, while keeping readable text available.
5. Unknown Dindi, no confirmed update, unclear speech, stale information, and failed recognition produce explicit uncertainty and a prompt to seek a volunteer or local help point. Never generate a plausible-sounding camp location from missing data.

### Toilet inquiry and reporting

1. A designated volunteer selects a known facility or landmark and records or enters observations about water, privacy, and usability. The volunteer reviews the interpreted fields before publishing.
2. A pilgrim speaks or types a query for nearby toilets. In the demo, location context is selected explicitly (for example, a halt area); do not imply that the system knows the caller's GPS position.
3. Show only reports still considered recent, their verification time, and the reported conditions. If no recent verified report exists, say so. Make the same information available in speech where supported.
4. A volunteer can correct a report. A report that has expired or been superseded must not be presented as a current recommendation.

## Feature boundaries

**Must have for the first demo:** role-based views or simulator modes; seeded Dindis and halt areas; leader confirmation of extracted camp fields; Dindi-number lookup; volunteer-confirmed toilet reports; timestamps and explicit unknown/stale states; microphone path plus typed fallback; output in text with spoken playback where supported; representative Marathi, code-mixed, and Kannada examples.

**Nice to have after core flows work:** landmark alias matching; explicit handling of spoken self-corrections; a short summary of multiple recent toilet reports; accessibility testing with older pilgrims; a demo toggle that simulates connection or recognition failure. Do not silently substitute synthetic example data for live verified reports in a field pilot.

**Out of scope for this prototype:** live missed-call callback or IVR integration, guaranteed operation during network congestion, offline kiosk/sync, automatic verification of volunteer reports, public crowdsourced toilet ratings, emergency dispatch, and a production-scale rollout.

## Proposed implementation

- Next.js/TypeScript web app with a pilgrim simulator, leader view, volunteer view, and seeded demo data.
- Keep speech input, transcription, text-to-speech, and structured extraction behind small interfaces so browser and hosted providers can be swapped. Browser microphone/recognition support and language coverage must be tested, not assumed; typed input is always available.
- Model Dindi, halt area, confirmed camp update, facility, verified facility report, and demo lookup attempt. Retain the original utterance or text during review so a user can correct the extraction. Persistence, provider, authentication, and retention strategy are TBD.
- An extraction response should include the proposed Dindi reference, landmark/directions or facility conditions, and any uncertainty. Treat AI output as untrusted until the responsible leader or volunteer confirms it. The pilgrim response must derive from confirmed records, not an unconstrained model answer.
- Separate what the web simulation demonstrates from a future telephony channel. A missed call cannot carry a spoken query: a real missed-call product would need a working callback before speech collection, plus a plan for failed connections.

## Safety and privacy requirements

- Show who verified each update and when. Do not present an unconfirmed extraction or expired report as current.
- Define expiry windows before field testing; a fixed 30-minute toilet expiry has been discussed, but is **not yet agreed**. Expired information can be labeled unavailable instead of guessed.
- Never claim a pilgrim has been found based only on listening to an answer; collect an explicit confirmation for measurement.
- Limit personal data to what the demo requires. Do not collect precise pilgrim location or phone numbers by default. Consent, access control for leader/volunteer roles, retention, and deletion rules must be resolved before real-user testing.
- Provide a visible route to human help in every unknown, stale, or failed-call scenario. This is informational assistance, not an emergency service.

## Build sequence and acceptance checks

1. **Foundation:** create seeded Dindis, halt areas, facilities, and role-specific views. A user can move between leader, volunteer, and pilgrim simulations without confusing sample data with live data.
2. **Camp journey:** implement leader input, AI extraction, review/correction, publishing, and Dindi-number lookup. Check that an unconfirmed update is never returned, corrections win over extracted text, and unknown numbers get an honest answer.
3. **Toilet journey:** implement volunteer review/publishing and a pilgrim query for a selected area. Check that no report, expired report, and conflicting/updated reports are identified clearly.
4. **Speech and languages:** connect microphone/transcription and playback behind provider interfaces; keep typed fallback. Test representative Marathi, Marathi-Hindi code-mixed, and Kannada inputs, plus recognition failure. If a browser or provider cannot handle a language, disclose that in the demo rather than claiming support.
5. **Demo and field-readiness review:** test navigation on mobile, readable output, timestamps, role permissions, and simulated failure states. Separate working features from mocked or seeded behavior in the demo script.

## Pilot hypothesis and measurement (not prototype claims)

A possible later pilot covers 10 Dindis, roughly 3,000 pilgrims if each has about 300 members. This is potential reach, not expected usage. Record a baseline for how long separation cases take to resolve, then measure from first help-seeking attempt to explicit confirmation of reaching the right group. A 50% reduction against that baseline is a proposed target to test, not an achieved result. Also record leader update frequency, confirmed correct answers, failed connection attempts, toilet-report freshness, and whether suggested facilities were usable on arrival. Short voluntary interviews should capture whether the service actually saved time or reduced worry. Real call reachability must be measured, since the prototype's web success cannot establish network performance during Wari.

## Open decisions before implementation or deployment

- Which speech/AI providers can reliably handle the chosen languages and accents? What remains simulated if they cannot?
- How will leaders and designated volunteers be authenticated, and who resolves conflicting updates?
- What exact report expiry windows and locality/ranking rules should apply to toilets and camp locations?
- What data store, hosting, consent process, retention period, and deletion process are appropriate for real-user testing?
- What human help details should be displayed for a given halt area, and how will they be verified?
- If telephony is added later, which provider, phone number, callback behavior, cost model, and congestion-testing plan will be used?
