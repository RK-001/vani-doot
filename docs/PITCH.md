---
marp: true
theme: default
paginate: true
size: 16:9
title: "Vani-Doot: confirmed local information, spoken in your language"
description: "A voice-first Wari prototype and a roadmap to a phone-accessible service."
style: |
  section { font-family: "Segoe UI", "Noto Sans", sans-serif; font-size: 27px; padding: 46px 60px; background: #fffaf2; color: #1d1a16; line-height: 1.4; }
  h1 { color: #9a3412; font-size: 43px; line-height: 1.15; margin-bottom: 22px; }
  h2 { color: #c2410c; font-size: 30px; }
  strong { color: #9a3412; }
  a { color: #9a3412; }
  table { font-size: 22px; }
  blockquote { border-left: 6px solid #c2410c; color: #3b342c; font-size: 29px; padding-left: 18px; }
  section.lead h1 { font-size: 64px; }
  section.lead h2 { font-size: 36px; }
  section.proof { font-size: 25px; }
  section.proof h1 { font-size: 39px; }
  section.compact { font-size: 25px; }
  section.compact table { font-size: 21px; }
  .small { font-size: 19px; color: #6b6258; }
---

<!-- _class: lead -->
<!-- _paginate: false -->

# Vani-Doot (वाणी-दूत)
## Your group moves. Its confirmed update should reach you.

**One leader's update → many pilgrims' spoken answers.**

For the Pandharpur Wari: camp landmarks and toilet conditions, in the pilgrim's language.

**Vision:** a phone-accessible voice service.  
**Built today:** the working information engine, demonstrated on the web.

<span class="small">Public infrastructure and civic services · Solo hackathon prototype</span>

---

# The problem is a moving destination

During the Wari pilgrimage to Pandharpur, groups called **Dindis** move between halt villages. Knowing a group's number does not tell you its current camp landmark.

> Imagine a pilgrim returning from getting water.  
> "I know my Dindi is 47. Where are they staying now?"

- An unfamiliar village and a language barrier can make asking for directions difficult.
- Reading or navigating a map may be inconvenient or inaccessible.
- Toilet information also changes: **is there water, and do the doors offer privacy?**

<span class="small">Founder insight: helping pilgrims locate Dindi camps in Pandharpur. The scene above is illustrative, not a recorded user study.</span>

---

# The original idea: a voice messenger

**Ask for the Dindi number. Hear its last confirmed camp update.**

1. A leader speaks the camp landmark, directions and timing.
2. AI proposes structured fields; a responsible person checks and publishes.
3. A pilgrim asks in their language and hears the confirmed information.
4. If the information is missing or expired, the service says so and offers human help.

**Long-term channel:** missed call → callback → spoken question → spoken answer, including on a feature phone.

<span class="small">That phone channel is not built yet. It still needs a working call connection; neither the web demo nor a callback solves network congestion.</span>

---

# Why this is more than a voice chatbot

The missing link is **Dindi number → recent, accountable camp update**.

| Existing approach | What Vani-Doot adds |
| --- | --- |
| Maps | A leader-provided destination landmark to ask about |
| Messages and group chats | A latest-update view with a visible expiry policy |
| Calling the leader repeatedly | A reusable update that can answer many lookups |
| Volunteers and help desks | A shared information source, not a replacement for people |

**The important boundary:** AI helps structure and understand information. It is not allowed to invent a destination during lookup.

---

<!-- _class: proof -->

# Proof 1: speak, review, then publish

![bg right:44% contain](pitch/leader-review.png)

**Dindi 47 · demo leader PIN**

A Marathi message describes the **Vitthal temple, behind the ST stand, until 6 pm**.

- Wispr Flow dictates into the text box.
- Sarvam drafts landmark, directions and timing in four language versions.
- The original message stays visible for review.
- Only **Confirm & publish** creates the camp record.

**Video proof:** Dindi 47 has no seeded camp update. Its draft is unavailable to pilgrims until publication.

<span class="small">Actual prototype screenshot. Human confirmation is a workflow step, not independent proof that the camp exists.</span>

---

<!-- _class: proof -->

# Proof 2: ask in Kannada, hear the update

![bg right:43% contain](pitch/pilgrim-answers.png)

**"ದಿಂಡಿ ನಲವತ್ತೇಳು ಎಲ್ಲಿದೆ?"**  
*Where is Dindi forty-seven?*

- Lookup resolves the question to the published Dindi record.
- **Sarvam Bulbul** speaks a fixed template plus confirmed fields.
- The answer names the confirmer and update age.

**Same query after expiry:** no current location is given. The help point for the **selected halt area** is shown and included in the spoken response.

<span class="small">Local-run screenshots · sample records · no GPS ranking</span>

---

<!-- _class: compact -->

# The trust boundary is the product

| Guardrail implemented | What it does not guarantee |
| --- | --- |
| Review before publication | AI drafts and translations can still be wrong |
| Fixed answer templates | The inserted fields were AI-assisted; humans must check them |
| One-hour expiry and replacement | Conditions can change sooner; the window is a prototype policy |
| Number-disagreement prompt | Indic number words still depend on AI; ambiguity can remain |
| Camp publication checked against a demo PIN | Public sample PINs are not production authentication |

**Uncertainty must stay visible:** no update, expired update and an unclear request are different states—not invitations to guess.

Before a pilot: verified landmarks, language review, and updates on movement and before expiry. No refresh means no current answer.

<!-- Presenter note: One-hour expiry limits the age of a record; it does not establish that the group stayed put. A real pilot must measure update burden and refine this policy. -->

---

<!-- _class: proof -->

# Same workflow, another civic need

![bg right:44% contain](pitch/volunteer-review.png)

**Toilet conditions: water, cleanliness and privacy.**

A Roman-script Marathi report says:  
*"Bus stand javal sandas ghan aahe, pani nahi, darala kadi nahi."*

- AI proposes fields for volunteer review.
- An explicit correction replaces the earlier report.
- The pilgrim hears the reported conditions, checker and age.

**Scope:** reports for a selected halt area, not GPS-based navigation or a safety guarantee.

<span class="small">The volunteer role is open in this demo. Designated, authenticated reporters are required before a field pilot.</span>

---

# Voice is a workflow, not a decoration

**Wispr Flow: input**  
Dictates into ordinary text boxes; the app has no embedded microphone or Wispr API integration. Typing remains available.

**Sarvam: understanding and output**  
Drafts multilingual fields, classifies ambiguous questions and speaks the answer.

**Interaction choices for dictation**
- Explicit submission: a pause must not send an unfinished message.
- Original words beside editable fields: correct recognition and extraction errors.
- Large text and playback: listen, read or ask with assistance.

**Today:** connected web use, with help-desk-assisted use as a pilot option.  
**Next:** the same information workflow reached through a phone line.

---

<!-- _class: compact -->

# Built, tested—and not yet field-ready

**Working prototype**
- Camp and toilet journeys, with correction, replacement and expiry.
- Four language versions; 23 unit tests and 28 smoke checks.
- Keyless run verified: rules, manual review and text; browser voice only when available.

**Known limits**
- No shared storage: Netlify instances can disagree. Record locally.
- Public PINs, open volunteer/operator roles and unverified sample help points.
- No phone/offline access, field-accuracy study or measured reunions.
- Query text is logged in memory; configured AI providers receive requests.

<span class="small">Tests validate software behavior—not language accuracy, field safety or impact.</span>

<!-- Presenter note: A typed-input video proves the application flow, not speech recognition. Actual Wispr dictation must be captured to claim that evidence. -->

---

<!-- _class: compact -->

# Launch small. Measure what matters.

| Stage | Action | Evidence to collect |
| --- | --- | --- |
| **Prepare** | Shared storage, role access, verified help points, language review and a retention/consent policy | Correct records and accountable operators |
| **Assisted pilot** | One halt area, 10 willing Dindi leaders; volunteers help pilgrims ask | Update frequency, wrong answers and usable toilet reports |
| **Phone experiment** | Telephony partner; callback, speech input, number confirmation and retry behavior | Connected calls and correct answers during crowd peaks |

**Primary outcome:** time from help-seeking to **explicit confirmation of reaching the group**, compared with a baseline—not a count of lookups.

**Hypothesis, not traction:** if 10 participating Dindis average 300 people, potential reach is 3,000. A 50% time reduction is a target to test, not an achieved result.

<span class="small">Potential operator: a Palkhi trust or local help-desk organiser. Partner interest, funding and unit economics are not yet validated.</span>

<!-- Presenter note: Do not promise that a callback works without connectivity. It needs a telephony integration and connected calls. A feature-phone user would not need Wispr installed; the future telephone speech layer would be separate. -->

---

<!-- _class: lead -->

# A familiar voice. An accountable update.

**Vani-Doot connects the people who know today's conditions  
to the pilgrims who need to hear them.**

**Seeking:** 10 pilot Dindi leaders, a local help-point organiser, native-language reviewers and a telephony partner.

[Try the web prototype](https://vani-doot.netlify.app) · [Open the code](https://github.com/RK-001/vani-doot)

Demo video: *YouTube link*

<span class="small">Live link is best effort; record the demo locally. Phone access is the roadmap, not a current feature. Informational assistance, not an emergency service.</span>
