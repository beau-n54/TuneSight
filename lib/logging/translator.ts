import { translateBm3Rows } from "./bm3.ts";
import { channelRecognition } from "./channelRecognition.ts";
import { translateDimsportRows } from "./dimsport.ts";
import { getMissingCoreChannels } from "./helpers.ts";
import { translateMhdRows } from "./mhd.ts";
import { translateProtoolRows } from "./protool.ts";
import { translateXhpRows } from "./xhp.ts";
import type { TranslatedLog } from "./types";

function hasHeader(lowerHeaders: string[], terms: string[]): boolean {
  return lowerHeaders.some((header) => terms.some((term) => header.includes(term)));
}

function resolveMhdBm3(rawRows: Record<string, unknown>[], preferMhd: boolean): TranslatedLog {
  const headers = Object.keys(rawRows[0] ?? {});
  const signature = ["boostPsi", "boostTargetPsi", "acceleratorPedal"];
  const recognisesSignature = (format: string) => {
    const { fields } = channelRecognition(headers, format, signature);
    return signature.every(field => fields[field].length > 0);
  };
  // Bound the correction to an already selected MHD/BM3 route and the existing
  // BM3 boost/target/pedal contract. Generic time/RPM aliases cannot select it.
  if (!recognisesSignature("bm3")) return preferMhd ? translateMhdRows(rawRows) : translateBm3Rows(rawRows);

  const mhd = translateMhdRows(rawRows), bm3 = translateBm3Rows(rawRows);
  // Preserve the released interpretation of shared layouts. This is a channel
  // contract choice, not evidence of the physical logger's identity.
  const selected = preferMhd && recognisesSignature("mhd") ? mhd : bm3;
  selected.rows.forEach((row, index) => {
    const fields = Object.keys(row).filter(field => field !== "throttle" && field !== "boostErrorPsi");
    const rowHeaders = Object.keys(rawRows[index]);
    const mhdFields = channelRecognition(rowHeaders, "mhd", fields).fields;
    const bm3Fields = channelRecognition(rowHeaders, "bm3", fields).fields;
    for (const field of fields) {
      const left = mhd.rows[index][field], right = bm3.rows[index][field];
      // Do not merge contracts or bypass either reader's channel ambiguity.
      // Empty/opposing columns for other quantities are not whole-log vetoes.
      if (mhdFields[field].length > 1 || bm3Fields[field].length > 1 ||
          (left != null && right != null && left !== right)) row[field] = null;
    }
    row.throttle = row.acceleratorPedal ?? row.throttlePlate;
    row.boostErrorPsi = row.boostPsi != null && row.boostTargetPsi != null ? row.boostTargetPsi - row.boostPsi : null;
  });
  selected.missingCoreChannels = getMissingCoreChannels(selected.rows);
  return selected;
}

export function translateLogRows(rawRows: Record<string, unknown>[]): TranslatedLog {
  const headers = Object.keys(rawRows[0] ?? {});
  const lowerHeaders = headers.map((header) => header.toLowerCase());

  const isMhd = hasHeader(lowerHeaders, [
    "boost mean psi",
    "boost target",
    "wgdc",
    "bank 1 afr",
  ]);

  const isBm3 = hasHeader(lowerHeaders, [
    "load actual",
    "boost pressure",
    "ignition timing",
    "pedal position",
  ]);

  const isXhp = hasHeader(lowerHeaders, [
    "gear",
    "transmission",
    "torque converter",
    "shift",
  ]);

  const isDimsport = hasHeader(lowerHeaders, [
    "manifold pressure",
    "actual torque",
  ]);

  const isProtool = hasHeader(lowerHeaders, [
    "protool",
    "boost pressure actual",
  ]);

  if (isMhd || isBm3) return resolveMhdBm3(rawRows, isMhd);
  if (isXhp) return translateXhpRows(rawRows);
  if (isDimsport) return translateDimsportRows(rawRows);
  if (isProtool) return translateProtoolRows(rawRows);

  return {
    platform: "unknown",
    confidence: 0.2,
    rowCount: rawRows.length,
    rows: [],
    detectedHeaders: headers,
    missingCoreChannels: [],
  };
}
