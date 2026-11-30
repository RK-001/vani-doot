"use client";

import { foreignScript, SCRIPT_NAMES } from "@/lib/domain/script";
import { LANGS, LANG_LABELS, type L10n } from "@/lib/domain/types";

/** Four editable language versions of one field, so the person confirming can check each. */
export function LangFields({
  label,
  value,
  onChange,
}: {
  label: string;
  value: L10n;
  onChange: (v: L10n) => void;
}) {
  return (
    <fieldset className="langfields">
      <legend>{label}</legend>
      {LANGS.map((l) => {
        const wrong = foreignScript(value[l], l);
        const hintId = `${label}-${l}-script`.replace(/\W+/g, "-");
        return (
          <label key={l}>
            <span>{LANG_LABELS[l]}</span>
            <span className="field">
              <input
                value={value[l]}
                maxLength={300}
                onChange={(e) => onChange({ ...value, [l]: e.target.value })}
                lang={l}
                aria-invalid={wrong ? true : undefined}
                aria-describedby={wrong ? hintId : undefined}
                className={wrong ? "mismatch" : undefined}
              />
              {wrong && (
                <small id={hintId} className="mismatch-hint">
                  Contains {SCRIPT_NAMES[wrong]} letters. Please check this {LANG_LABELS[l]} text.
                </small>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function Notice({ kind, children }: { kind: "info" | "warn" | "error" | "ok"; children: React.ReactNode }) {
  return <div className={`notice ${kind}`} role={kind === "error" ? "alert" : "status"}>{children}</div>;
}

export function DictationHint() {
  return (
    <p className="hint">
      Click in the box, then speak with <strong>Wispr Flow</strong> (or type). Nothing is sent until you press the button
      (or Ctrl+Enter).
    </p>
  );
}
