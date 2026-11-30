"use client";

import { useCallback, useEffect, useState } from "react";
import { Notice } from "@/components/ui";

interface Op {
  now: number;
  settings: { clockOffsetMs: number; simulateLlmFailure: boolean };
  dindis: { number: number; name: string; leaderName: string; pin: string }[];
  camp: { id: string; dindi: number; landmark: string; by: string; at: number; expiresAt: number; superseded: boolean }[];
  toilet: { id: string; area: string; location: string; by: string; at: number; expiresAt: number; superseded: boolean }[];
  logs: { id: string; at: number; kind: string; queryText: string; status: string }[];
}

const fmt = (t: number) => new Date(t).toLocaleTimeString("en-IN", { hour12: false });

export default function OperatorPage() {
  const [op, setOp] = useState<Op | null>(null);
  const [error, setError] = useState("");
  const [ai, setAi] = useState<boolean | null>(null);

  const load = useCallback(async () => {
    try {
      const [o, s] = await Promise.all([fetch("/api/operator").then((r) => r.json()), fetch("/api/state").then((r) => r.json())]);
      setOp(o);
      setAi(s.aiConfigured);
    } catch {
      setError("Could not load operator data.");
    }
  }, []);

  useEffect(() => {
    Promise.all([fetch("/api/operator").then((r) => r.json()), fetch("/api/state").then((r) => r.json())])
      .then(([o, s]) => {
        setOp(o);
        setAi(s.aiConfigured);
      })
      .catch(() => setError("Could not load operator data."));
  }, []);

  async function act(body: unknown) {
    await fetch("/api/operator", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    await load();
  }

  if (!op) return <section><h1>Demo operator</h1>{error ? <Notice kind="error">{error}</Notice> : <p>Loading…</p>}</section>;
  const offsetMin = Math.round(op.settings.clockOffsetMs / 60000);

  return (
    <section>
      <h1>Demo operator</h1>
      <Notice kind="warn">Demo-only controls. Seeded records and PINs below are sample data, not live information.</Notice>
      <Notice kind={ai ? "ok" : "warn"}>{ai ? "Sarvam AI key found: AI extraction and voice are active." : "No Sarvam key: using simple rules and browser voice."}</Notice>

      <div className="card">
        <h2>Controls</h2>
        <div className="row">
          <button onClick={() => act({ action: "reset" })}>Reset demo data</button>
          <button onClick={() => act({ action: "clock", minutes: offsetMin + 30 })}>Clock +30 min</button>
          <button onClick={() => act({ action: "clock", minutes: 0 })}>Clock reset</button>
          <button onClick={() => act({ action: "llmFailure", on: !op.settings.simulateLlmFailure })}>
            AI failure: {op.settings.simulateLlmFailure ? "ON" : "off"}
          </button>
        </div>
        <p className="meta">Demo clock offset: +{offsetMin} min. Current demo time {fmt(op.now)} (records expire after 60 min).</p>
      </div>

      <div className="card">
        <h2>Registered leaders (demo PINs)</h2>
        <table>
          <tbody>
            {op.dindis.map((d) => (
              <tr key={d.number}><td>Dindi {d.number}</td><td>{d.leaderName}</td><td>PIN {d.pin}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Camp updates</h2>
        <table>
          <tbody>
            {op.camp.map((u) => (
              <tr key={u.id} className={u.superseded ? "dim" : ""}>
                <td>Dindi {u.dindi}</td><td>{u.landmark}</td><td>{u.by}</td><td>{fmt(u.at)} → {fmt(u.expiresAt)}</td>
                <td>{u.superseded ? "superseded" : op.now >= u.expiresAt ? "expired" : "active"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Toilet reports</h2>
        <table>
          <tbody>
            {op.toilet.map((r) => (
              <tr key={r.id} className={r.superseded ? "dim" : ""}>
                <td>{r.area}</td><td>{r.location}</td><td>{r.by}</td><td>{fmt(r.at)} → {fmt(r.expiresAt)}</td>
                <td>{r.superseded ? "superseded" : op.now >= r.expiresAt ? "expired" : "active"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Recent pilgrim lookups</h2>
        <button onClick={load}>Refresh</button>
        <table>
          <tbody>
            {op.logs.map((l) => (
              <tr key={l.id}><td>{fmt(l.at)}</td><td>{l.kind}</td><td>{l.status}</td><td>{l.queryText}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
