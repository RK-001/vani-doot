import { json, pinLocked, recordPinFailure } from "@/lib/api";
import type { Dindi } from "@/lib/domain/types";
import { store } from "@/lib/store/store";

/** Demo leader check shared by extract and publish, with lockout after repeated wrong PINs. */
export function checkLeader(req: Request, dindiNumber: number, pin: string): { ok: true; dindi: Dindi } | { ok: false; res: Response } {
  if (pinLocked(req)) return { ok: false, res: json({ error: "Too many wrong PINs. Please wait a minute." }, 429) };
  const dindi = store.dindi(dindiNumber);
  if (!dindi || dindi.pin !== pin) {
    recordPinFailure(req);
    return { ok: false, res: json({ error: "Wrong Dindi number or PIN." }, 401) };
  }
  return { ok: true, dindi };
}
