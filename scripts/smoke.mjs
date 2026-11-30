// End-to-end check of every flow against a running server (no key needed). Usage: npm run smoke [-- http://localhost:3000]
const B = process.argv[2] || process.env.BASE_URL || "http://localhost:3000";
let failed = 0;
const post = async (u, b) => { const r = await fetch(B + u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }); return { s: r.status, j: await r.json() }; };
const get = async (u) => (await fetch(B + u)).json();
const ok = (name, cond, extra = "") => { if (!cond) failed++; console.log((cond ? "PASS " : "FAIL ") + name + (extra ? "  -> " + extra : "")); };

await post("/api/operator", { action: "reset" });
let st = await get("/api/state");
ok("state is live (not prerendered)", Array.isArray(st.activeToiletReports) && st.activeToiletReports.length === 1);

// Leader flow
let r = await post("/api/extract", { role: "camp", text: "Dindi 47 Maruti mandir", dindiNumber: 47, pin: "0000" });
ok("wrong PIN rejected", r.s === 401);
r = await post("/api/extract", { role: "camp", text: "दिंडी ४७ हनुमान मंदिर शाळेजवळ", dindiNumber: 47, pin: "4747" });
ok("extract works", r.s === 200 && r.j.data.dindiNumber === 47, r.j.source);
r = await post("/api/extract", { role: "camp", text: "Dindi 52 at school", dindiNumber: 47, pin: "4747" });
ok("mismatched Dindi flagged", r.j.mismatchedDindi === 52);
const L = (s) => ({ mr: s, kn: s, hi: s, en: s });
r = await post("/api/publish/camp", { dindiNumber: 47, pin: "4747", rawText: "x", landmark: L(""), directions: L(""), timing: L("") });
ok("publish blocked without landmark", r.s === 400);
r = await post("/api/publish/camp", { dindiNumber: 47, pin: "4747", rawText: "x", landmark: L("Hanuman temple"), directions: L("Near school."), timing: L("") });
ok("leader publish", r.s === 200);

// Pilgrim flow
r = await post("/api/query", { text: "ದಿಂಡಿ ೪೭ ಎಲ್ಲಿದೆ", lang: "kn", haltAreaId: "wakhari" });
ok("Kannada digits -> found via rules", r.j.status === "found" && r.j.understoodBy === "rules", r.j.answer);
r = await post("/api/publish/camp", { dindiNumber: 47, pin: "4747", rawText: "y", landmark: L("Vitthal temple"), directions: L(""), timing: L("until 6 pm") });
r = await post("/api/query", { text: "Dindi 47", lang: "en", haltAreaId: "wakhari" });
ok("newer update supersedes, with timing", r.j.answer.includes("Vitthal temple") && r.j.answer.includes("Timing: until 6 pm.") && !r.j.answer.includes("Hanuman"), r.j.answer);
r = await post("/api/query", { text: "Dindi 999", lang: "en", haltAreaId: "wakhari" });
ok("unregistered Dindi", r.j.status === "unknown_dindi" && r.j.spoken.includes("For help"), r.j.spoken);
r = await post("/api/query", { text: "Dindi 23", lang: "mr", haltAreaId: "velapur" });
ok("no update yet + Velapur help point", r.j.status === "none" && r.j.helpPoint.includes("वेळापूर"), r.j.spoken);
r = await post("/api/query", { text: "hello", lang: "en", haltAreaId: "wakhari" });
ok("unclear", r.j.status === "unclear");

// Volunteer flow + correction
st = await get("/api/state");
const orig = st.activeToiletReports[0];
r = await post("/api/extract", { role: "toilet", text: "bus stand toilets dirty no water" });
ok("toilet extract", r.s === 200, r.j.source);
r = await post("/api/publish/toilet", { haltAreaId: "wakhari", reportedBy: "Volunteer Asha", rawText: "x", location: L("Bus depot toilets"), cleanliness: "dirty", water: "no", privacy: "yes", notes: L(""), replacesId: orig.id });
ok("correction published", r.s === 200);
r = await post("/api/query", { text: "toilet", lang: "en", haltAreaId: "wakhari" });
ok("only corrected report shown", r.j.answer.includes("Bus depot") && !r.j.answer.includes("Toilets near the bus stand"), r.j.answer);

// Expiry via demo clock
await post("/api/operator", { action: "clock", minutes: 61 });
r = await post("/api/query", { text: "Dindi 47", lang: "en", haltAreaId: "wakhari" });
ok("camp expired after 1h", r.j.status === "expired", r.j.answer);
r = await post("/api/query", { text: "toilet", lang: "en", haltAreaId: "wakhari" });
ok("toilet expired after 1h", r.j.status === "none");
await post("/api/operator", { action: "clock", minutes: 0 });

// TTS: real audio with a key, graceful null without one. Only answers this server produced are voiced.
r = await post("/api/query", { text: "Dindi 12", lang: "en", haltAreaId: "wakhari" });
const spokenText = r.j.spoken;
r = await post("/api/tts", { text: spokenText, lang: "en" });
ok("tts", st.aiConfigured ? typeof r.j.audio === "string" && r.j.audio.length > 1000 : r.j.audio === null && r.j.reason === "no_key", st.aiConfigured ? "sarvam" : "no key");
r = await post("/api/tts", { text: "Free speech for anyone on the internet", lang: "en" });
ok("tts refuses text the server did not produce", r.s === 403 && r.j.audio === null);

// A language left blank falls back to a confirmed version instead of leaving a hole.
await post("/api/publish/camp", { dindiNumber: 61, pin: "6161", rawText: "x", landmark: { mr: "", kn: "", hi: "", en: "Vitthal temple" }, directions: L(""), timing: L("") });
r = await post("/api/query", { text: "ದಿಂಡಿ 61", lang: "kn", haltAreaId: "wakhari" });
ok("blank language falls back", r.j.status === "found" && r.j.answer.includes("Vitthal temple"), r.j.answer);

// Bad input
r = await post("/api/query", { text: "", lang: "xx", haltAreaId: "wakhari" });
ok("invalid input rejected", r.s === 400);

// PIN guessing: a few typos never block a real leader; repeated wrong PINs lock out (extract and publish share the count).
const camp12 = (pin) => post("/api/publish/camp", { dindiNumber: 12, pin, rawText: "x", landmark: L("Seed temple"), directions: L(""), timing: L("") });
for (let i = 0; i < 3; i++) await camp12(String(1000 + i));
ok("correct PIN still works after typos", (await camp12("1212")).s === 200);
let last = 0; for (let i = 0; i < 10; i++) last = (await post("/api/extract", { role: "camp", text: "x", dindiNumber: 12, pin: String(2000 + i) })).s;
ok("wrong PINs lock out (even the right PIN)", last === 429 && (await camp12("1212")).s === 429);
await post("/api/operator", { action: "reset" });
ok("demo reset clears the lockout", (await camp12("1212")).s === 200);

for (const p of ["/", "/pilgrim", "/leader", "/volunteer", "/operator"]) ok("page " + p, (await fetch(B + p)).status === 200);
await post("/api/operator", { action: "reset" });
console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
process.exit(failed ? 1 : 0);
