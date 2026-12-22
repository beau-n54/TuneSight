import { translateBm3Rows } from "../logging/bm3.ts";
import { channelRecognition } from "../logging/channelRecognition.ts";
import { translateMhdRows } from "../logging/mhd.ts";
import type { TranslatedLog } from "../logging/types.ts";

/** Read-time evidence about this exact source, not a stored-result version claim. */
export function sourceInterpretation(rawRows: Record<string, unknown>[], translated: TranslatedLog) {
  const contract = "mhd-bm3-dispatch-v2" as const;
  const unchanged = { contract, changedFromReleasedDispatch: false };
  if (translated.platform !== "mhd" && translated.platform !== "bm3") return unchanged;
  const headers = Object.keys(rawRows[0] ?? {});
  const signature = ["boostPsi", "boostTargetPsi", "acceleratorPedal"];
  const recognition = channelRecognition(headers, "bm3", signature);
  if (!signature.every(field => recognition.fields[field].length > 0)) return unchanged;

  // These are the released MHD route hints retained by the A02 dispatcher.
  // Only an already selected MHD/BM3 route and its exact BM3 signature reach here.
  const priorMhd = headers.some(header => ["boost mean psi", "boost target", "wgdc", "bank 1 afr"]
    .some(hint => header.toLowerCase().includes(hint)));
  const priorFormat = priorMhd ? "mhd" : "bm3";
  if (translated.platform !== priorFormat) return { contract, changedFromReleasedDispatch: true };

  // Replay the unchanged former channel contract against the SAME source rows.
  // A contract switch is affected even when readings coincide. This comparison
  // detects additional withheld observations; it never compares stored numbers
  // or treats matching stored metrics as proof of compatible provenance.
  const prior = priorMhd ? translateMhdRows(rawRows) : translateBm3Rows(rawRows);
  return { contract, changedFromReleasedDispatch: translated.rows.some((row, index) =>
    Object.keys(row).some(field => row[field] !== prior.rows[index]?.[field])) };
}
