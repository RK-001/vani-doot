"use client";

import { useEffect, useState } from "react";
import { DictationHint, LangFields, Notice } from "@/components/ui";
import { emptyL10n, type L10n } from "@/lib/domain/types";

interface DindiInfo {
  number: number;
  name: string;
}
interface Draft {
  /** The text exactly as it was understood; published as the original message even if the box is edited later. */
  rawText: string;
  landmark: L10n;
  directions: L10n;
  timing: L10n;
  uncertainty: string[];
}

export default function LeaderPage() {
  const [dindis, setDindis] = useState<DindiInfo[]>([]);
  const [dindiNumber, setDindiNumber] = useState(47);
  const [pin, setPin] = useState("");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [mismatch, setMismatch] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [published, setPublished] = useState("");

  useEffect(() => {
    fetch("/api/state")
      .then((r) => r.json())
      .then((s) => setDindis(s.dindis))
      .catch(() => setError("Could not load Dindis."));
  }, []);

  async function understand() {
    setBusy(true);
    setError("");
    setPublished("");
    setDraft(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "camp", text, dindiNumber, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not read the message.");
        return;
      }
      setDraft({ ...data.data, rawText: text, uncertainty: data.data.uncertainty ?? [] });
      setMismatch(data.mismatchedDindi);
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
      const res = await fetch("/api/publish/camp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dindiNumber, pin, rawText: draft.rawText, landmark: draft.landmark, directions: draft.directions, timing: draft.timing }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not publish.");
        return;
      }
      setPublished(`Published for Dindi ${dindiNumber}. Pilgrims will see it for 1 hour; a newer update replaces it.`);
      setDraft(null);
      setText("");
    } catch {
      setError("Could not reach the service.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1>Dindi leader</h1>
      <p className="lead">Say where your Dindi has camped. Check what the AI understood, then confirm.</p>

      <div className="row">
        <label>
          Your Dindi
          <select
            value={dindiNumber}
            onChange={(e) => {
              // A draft belongs to the Dindi it was read for.
              setDindiNumber(Number(e.target.value));
              setDraft(null);
              setMismatch(null);
            }}
          >
            {dindis.map((d) => (
              <option key={d.number} value={d.number}>{d.number} · {d.name}</option>
            ))}
          </select>
        </label>
        <label>
          Leader PIN (demo)
          <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} maxLength={10} />
        </label>
      </div>

      <label className="big">
        Camp update
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !busy && text.trim() && pin) {
              e.preventDefault();
              void understand();
            }
          }}
          rows={4}
          maxLength={1000}
          placeholder="Dindi 47 maruti mandir, shalechya mage, pani tankijaval"
        />
      </label>
      <DictationHint />
      <button className="primary" onClick={understand} disabled={busy || !text.trim() || !pin}>
        {busy && !draft ? "Reading…" : "Understand"}
      </button>

      {error && <Notice kind="error">{error}</Notice>}
      {published && <Notice kind="ok">{published}</Notice>}

      {draft && (
        <div className="card">
          <h2>Review before publishing</h2>
          <p className="meta">What you said: &ldquo;{draft.rawText}&rdquo;</p>
          {mismatch !== null && (
            <Notice kind="warn">You mentioned Dindi {mismatch}, but you are publishing for Dindi {dindiNumber}. Check this before confirming.</Notice>
          )}
          {draft.uncertainty.map((u) => <Notice key={u} kind="warn">{u}</Notice>)}
          <LangFields label="Where the Dindi is camped (landmark)" value={draft.landmark} onChange={(landmark) => setDraft({ ...draft, landmark })} />
          <LangFields label="Directions (optional)" value={draft.directions} onChange={(directions) => setDraft({ ...draft, directions })} />
          <LangFields label="Timing (optional), e.g. until 6 pm" value={draft.timing} onChange={(timing) => setDraft({ ...draft, timing })} />
          <p className="meta">You are confirming that this is correct. Pilgrims will hear exactly these words.</p>
          <div className="row">
            <button className="primary" onClick={publish} disabled={busy}>Confirm &amp; publish</button>
            <button onClick={() => setDraft({ ...draft, landmark: emptyL10n(), directions: emptyL10n(), timing: emptyL10n(), uncertainty: [] })}>Clear fields</button>
          </div>
        </div>
      )}
    </section>
  );
}
