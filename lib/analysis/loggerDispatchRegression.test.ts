import assert from "node:assert/strict";
import test from "node:test";
import { parseBoundedLogCsv } from "../logging/boundedCsv.ts";
import { translateBm3Rows } from "../logging/bm3.ts";
import { translateMhdRows } from "../logging/mhd.ts";
import { buildQualifiedParsedLog } from "./qualifiedAnalysisInput.ts";
import { parseSourceMeasurements } from "./analysisCapabilities.ts";
import { readOwnedAnalysisSource } from "./analysisSource.ts";
import { qualifyEvidenceSource } from "./evidenceSourceQualification.ts";
import { sourceInvestigation } from "./sourceInvestigation.ts";

// Controlled synthetic rows, derived from the 31 October audit reproduction.
const csv = "Time,RPM,Boost (psi),Boost Target (psi),Pedal Position (%),Wastegate (%)\n0,3000,10,12,95,60\n1,3500,10,12,95,60\n2,4000,10,12,95,60";
const context = { sourceLogId: "synthetic-a02", sourceAvailability: "available" as const };

test("A02 CSV-to-Analysis retains exact numbers, units, source headers and direct translation", () => {
  const rows = parseBoundedLogCsv(csv).rows;
  const qualification = qualifyEvidenceSource(rows, context);
  assert.equal(qualification.kind, "supported_and_usable");
  assert.deepEqual(qualification.translatedLog, translateBm3Rows(rows));
  const measurements = parseSourceMeasurements(csv);
  assert.equal(measurements.sourceFormat, "bm3");
  assert.deepEqual(measurements.timestamps, [0, 1, 2]);
  assert.deepEqual(measurements.parsedLog, buildQualifiedParsedLog(translateBm3Rows(rows)));
  for (const [key, value, unit, header] of [["boost", 10, "psi", "Boost (psi)"], ["boost_target", 12, "psi", "Boost Target (psi)"], ["accelerator_pedal", 95, "%", "Pedal Position (%)"], ["wgdc", 60, "%", "Wastegate (%)"]] as const) {
    assert.deepEqual(measurements.channels.find(channel => channel.key === key), { key, unit, values: [value, value, value] });
    assert.deepEqual(measurements.headerEvidence.channels.find(channel => channel.key === key)?.headers, [header]);
  }
  assert.equal(measurements.channels.some(channel => channel.key === "throttle"), false);
});

test("populated synthetic MHD and BM3 owned-source journeys retain exact pull intervals without persistence", async () => {
  const mhd = csv.replace("Boost (psi)", "Boost Mean PSI").replace("Boost Target (psi)", "Boost target (PSI)").replace("Pedal Position (%)", "Accel Ped. Pos. (%)").replace("Wastegate (%)", "WGDC Bank 1 (%)");
  for (const [text, platform] of [[csv, "bm3"], [mhd, "mhd"]]) {
    const log = Object.freeze({ id: "source", user_id: "owner", vehicle_id: "vehicle", created_at: "2026-11-01", raw_source_storage_path: "owner/vehicle/source.csv" });
    let reads = 0;
    const source = await readOwnedAnalysisSource(log, "owner", "vehicle", "https://project.invalid", async path => {
      assert.equal(path, log.raw_source_storage_path); reads++;
      return { data: new Blob([text]), error: null };
    });
    assert.equal(reads, 1);
    assert.equal(source.state, "available");
    assert.equal(source.measurements?.sourceFormat, platform);
    const investigation = sourceInvestigation(source);
    assert.equal(investigation.pullState, "observed");
    assert.equal(investigation.windows.length, 1);
    assert.deepEqual([investigation.windows[0].startSeconds, investigation.windows[0].endSeconds], [0, 2]);
  }
});

test("shared layout retains usable Analysis, full parsed semantics, units and source evidence", () => {
  const shared = csv.replace("Boost (psi)", "Boost (Pre-Throttle)[psig]").replace("Boost Target (psi)", "Boost pressure (Target)[psig]")
    .replace("Pedal Position (%)", "Accel. Pedal[%]").replace("Wastegate (%)", "WGDC[%]");
  const rows = parseBoundedLogCsv(shared).rows;
  assert.equal(qualifyEvidenceSource(rows, context).kind, "supported_and_usable");
  const mhd = translateMhdRows(rows), bm3 = translateBm3Rows(rows);
  assert.deepEqual({ ...mhd, platform: "contract" }, { ...bm3, platform: "contract" });
  const measurements = parseSourceMeasurements(shared);
  assert.equal(measurements.sourceFormat, "mhd"); // Retained contract label, not vendor attestation.
  assert.deepEqual(measurements.parsedLog, buildQualifiedParsedLog(mhd));
  assert.deepEqual(measurements.parsedLog, buildQualifiedParsedLog(bm3));
  assert.deepEqual(measurements.timestamps, [0, 1, 2]);
  assert.deepEqual(measurements.channels, [
    { key: "rpm", unit: "rpm", values: [3000, 3500, 4000] },
    { key: "boost", unit: "psi", values: [10, 10, 10] },
    { key: "boost_target", unit: "psi", values: [12, 12, 12] },
    { key: "accelerator_pedal", unit: "%", values: [95, 95, 95] },
    { key: "wgdc", unit: "%", values: [60, 60, 60] },
  ]);
  assert.deepEqual(measurements.headerEvidence.unassigned, []);
  assert.deepEqual(measurements.headerEvidence.channels.find(c => c.key === "boost")?.headers, ["Boost (Pre-Throttle)[psig]"]);
});

test("opposing optional or empty columns do not discard the BM3 Analysis path or invent a hybrid translator", () => {
  for (const [header, observation] of [["Boost Mean PSI", ""], ["Ethanol Content (Active) (%)", "50"]]) {
    const text = csv.split("\n").map((line, i) => line + "," + (i ? observation : header)).join("\n");
    assert.equal(qualifyEvidenceSource(parseBoundedLogCsv(text).rows, context).kind, "supported_and_usable");
    const measurements = parseSourceMeasurements(text);
    assert.deepEqual(measurements.channels, parseSourceMeasurements(csv).channels);
    assert(measurements.headerEvidence.unassigned.includes(header));
    assert.equal(measurements.channels.some(c => c.key === "ethanol"), false);
  }
});

test("missing, conflicting and unsupported inputs remain qualified through Analysis", () => {
  const gaps = csv.replace("1,3500,10,12,95,60", "1,3500,,12,,60");
  const measurements = parseSourceMeasurements(gaps);
  assert.deepEqual(measurements.channels.find(c => c.key === "boost")?.values, [10, null, 10]);
  assert.deepEqual(measurements.channels.find(c => c.key === "accelerator_pedal")?.values, [95, null, 95]);
  assert.equal(qualifyEvidenceSource(parseBoundedLogCsv(gaps).rows, context).kind, "invalid_or_incomplete_source");
  const mixed = "Time,RPM,Boost Mean PSI,Boost (psi),Boost Target (psi),Pedal Position (%)\n0,3000,22,10,12,95";
  assert.equal(qualifyEvidenceSource(parseBoundedLogCsv(mixed).rows, context).kind, "invalid_or_incomplete_source");
  const conflicting = parseSourceMeasurements(mixed);
  assert.equal(conflicting.channels.some(c => c.key === "boost"), false);
  assert.deepEqual(conflicting.channels.find(c => c.key === "boost_target")?.values, [12]);
  assert.deepEqual(conflicting.channels.find(c => c.key === "accelerator_pedal")?.values, [95]);
  assert(conflicting.blockers.some(blocker => blocker.startsWith("boost: no unambiguous")));
  const duplicates = csv.replace("Wastegate (%)", "Boost (psi)");
  assert.throws(() => parseSourceMeasurements(duplicates), /Ambiguous/);
});
