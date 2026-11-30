"use client";

import { useEffect, useState } from "react";
import { DictationHint, LangFields, Notice } from "@/components/ui";
import { pickL10n, type L10n, type Rating, type YesNo } from "@/lib/domain/types";

interface Area {
  id: string;
  name: L10n;
}
interface ActiveReport {
  id: string;
  haltAreaId: string;
  location: L10n;
  reportedBy: string;
}
interface Draft {
  /** The text exactly as it was understood; published as the original report even if the box is edited later. */
  rawText: string;
  location: L10n;
  cleanliness: Rating;
  water: YesNo;
  privacy: YesNo;
  notes: L10n;
  uncertainty: string[];
}

export default function VolunteerPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [active, setActive] = useState<ActiveReport[]>([]);
  const [replacesId, setReplacesId] = useState("");
  const [areaId, setAreaId] = useState("wakhari");
  const [name, setName] = useState("Volunteer Meena");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [published, setPublished] = useState("");

  const loadState = () =>
    fetch("/api/state")
      .then((r) => r.json())
      .then((s) => {
        setAreas(s.haltAreas);
        setActive(s.activeToiletReports);
      })
      .catch(() => setError("Could not load halt areas."));

  useEffect(() => {
    void loadState();
  }, []);

  const activeInArea = active.filter((r) => r.haltAreaId === areaId);

  async function understand() {
    setBusy(true);
    setError("");
    setPublished("");
    setDraft(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "toilet", text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not read the report.");
        return;
      }
      setDraft({ ...data.data, rawText: text, uncertainty: data.data.uncertainty ?? [] });
    } catch {
      setError("Could not reach the service.");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/publish/toilet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          haltAreaId: areaId,
          reportedBy: name,
          rawText: draft.rawText,
          location: draft.location,
          cleanliness: draft.cleanliness,
          water: draft.water,
          privacy: draft.privacy,
          notes: draft.notes,
          ...(replacesId ? { replacesId } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not publish.");
        return;
      }
      setPublished(
        replacesId
          ? "Correction published. The old report is no longer shown. Pilgrims will see this one for 1 hour."
          : "Report published. Pilgrims will see it for 1 hour.",
      );
      setDraft(null);
      setText("");
      setReplacesId("");
      void loadState();
    } catch {
      setError("Could not reach the service.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1>Volunteer: toilet report</h1>
      <p className="lead">Say what you see: where, how clean, is there water, is there privacy.</p>
      <Notice kind="info">Demo role: volunteers are not signed in here. A real service would register volunteers first.</Notice>

      <div className="row">
        <label>
          Halt area
          <select value={areaId} onChange={(e) => { setAreaId(e.target.value); setReplacesId(""); }}>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.name.mr} / {a.name.en}</option>
            ))}
          </select>
        </label>
        <label>
          Your name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        </label>
      </div>

      <label className="big">
        Toilet report
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !busy && text.trim() && name.trim()) {
              e.preventDefault();
              void understand();
            }
          }}
          rows={4}
          maxLength={1000}
          placeholder="Bus stand javal shauchalay swachh aahe, pani aahe, darala kadi aahe"
        />
      </label>
      <DictationHint />
      <button className="primary" onClick={understand} disabled={busy || !text.trim() || !name.trim()}>
        {busy && !draft ? "Reading…" : "Understand"}
      </button>

      {error && <Notice kind="error">{error}</Notice>}
      {published && <Notice kind="ok">{published}</Notice>}

      {draft && (
        <div className="card">
          <h2>Review before publishing</h2>
          <p className="meta">What you said: &ldquo;{draft.rawText}&rdquo;</p>
          {draft.uncertainty.map((u) => <Notice key={u} kind="warn">{u}</Notice>)}
          <LangFields label="Location" value={draft.location} onChange={(location) => setDraft({ ...draft, location })} />
          <div className="row">
            <label>
              Cleanliness
              <select value={draft.cleanliness} onChange={(e) => setDraft({ ...draft, cleanliness: e.target.value as Rating })}>
                <option value="clean">Clean</option>
                <option value="ok">Okay</option>
                <option value="dirty">Dirty</option>
                <option value="unknown">Not reported</option>
              </select>
            </label>
            <label>
              Water
              <select value={draft.water} onChange={(e) => setDraft({ ...draft, water: e.target.value as YesNo })}>
                <option value="yes">Available</option>
                <option value="no">Not available</option>
                <option value="unknown">Not reported</option>
              </select>
            </label>
            <label>
              Privacy
              <select value={draft.privacy} onChange={(e) => setDraft({ ...draft, privacy: e.target.value as YesNo })}>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="unknown">Not reported</option>
              </select>
            </label>
          </div>
          <LangFields label="Notes (optional)" value={draft.notes} onChange={(notes) => setDraft({ ...draft, notes })} />
          <label>
            This report is
            <select value={replacesId} onChange={(e) => setReplacesId(e.target.value)}>
              <option value="">A new place</option>
              {activeInArea.map((r) => (
                <option key={r.id} value={r.id}>A correction of: {pickL10n(r.location, "en")} ({r.reportedBy})</option>
              ))}
            </select>
          </label>
          <button className="primary" onClick={publish} disabled={busy}>Confirm &amp; publish</button>
        </div>
      )}
    </section>
  );
}
