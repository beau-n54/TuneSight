import assert from "node:assert/strict";
import test from "node:test";
import { parseSourceMeasurements } from "./analysisCapabilities.ts";

const bm3 = {Time: 0, RPM: 3000, "Boost (psi)": 10, "Boost Target (psi)": 12, "Pedal Position (%)": 95, "Wastegate (%)": 60};
const shared = {Time: 0, RPM: 3000, "Boost (Pre-Throttle)[psig]": 10, "Boost pressure (Target)[psig]": 12, "Accel. Pedal[%]": 95, "WGDC[%]": 60};
const parse = (row: Record<string, unknown>) => parseSourceMeasurements(Object.keys(row).join(",") + "\n" + Object.values(row).join(","));

test("A02 interpretation evidence records a source-contract switch independently of stored values", () => {
  for (const row of [bm3, {...bm3, "Boost Mean PSI": 22}, {...bm3, "Boost Mean PSI": 10}, {...bm3, "Boost Mean PSI": ""}]) {
    const before = JSON.stringify(row), result = parse(row);
    assert.deepEqual(result.interpretation, {contract: "mhd-bm3-dispatch-v2", changedFromReleasedDispatch: true});
    assert.equal(JSON.stringify(row), before);
  }
});

test("unchanged MHD, complete shared layouts and already-direct BM3 remain outside the correction", () => {
  for (const row of [
    shared,
    {Time: 0, RPM: 3000, "Boost Mean PSI": 10, "Boost target (PSI)": 12, "Accel Ped. Pos. (%)": 95, "WGDC Bank 1 (%)": 60},
    {Time: 0, RPM: 3000, "Boost (psi)": 10, "Target Boost (psi)": 12, "Pedal Position (%)": 95, "Wastegate (%)": 60},
    {...shared, "Lambda Actual": 0.85},
  ]) assert.equal(parse(row).interpretation.changedFromReleasedDispatch, false);
});

test("same-contract conflicts and opposing ambiguity are affected even without a format switch", () => {
  for (const row of [
    {...shared, "Rail pressure mean 1 (PSI)": 2400, "Rail Pressure (psi)": 2200},
    {...shared, "Boost (psi)": 10}, // BM3 duplicate aliases force withholding despite equal numbers.
    {...shared, "Boost (psi)": ""},
  ]) {
    const result = parse(row);
    assert.equal(result.sourceFormat, "mhd");
    assert.equal(result.interpretation.changedFromReleasedDispatch, true);
  }
  assert.equal(parse({...shared, "Rail pressure mean 1 (PSI)": 2200, "Rail Pressure (psi)": 2200}).interpretation.changedFromReleasedDispatch, false);
});

test("generic aliases, unsupported units and unrelated routes do not gain interpretation or parser support", () => {
  for (const row of [
    {Time: 0, Gear: 3, "Engine speed[1/min]": 3000},
    {Time: 0, "Manifold Pressure": 10, "Engine Speed (RPM)": 3000},
    {ProTool: "log", time: 0, rpm: 3000},
    {Time: 0, RPM: 3000, "Boost (kPa)": 10, "Boost Target (bar)": 12, "Pedal Position": 95},
  ]) assert.equal(parse(row).interpretation.changedFromReleasedDispatch, false);
  assert.throws(() => parseSourceMeasurements("Time,RPM,RPM\n0,3000,3000"), /Ambiguous/);
});

test("later-row disagreements are captured while agreeing shared source rows remain unchanged", () => {
  const row = {...shared, "Rail pressure mean 1 (PSI)": 2200, "Rail Pressure (psi)": 2200};
  const text = Object.keys(row).join(",") + "\n" + Object.values(row).join(",") + "\n" + Object.values({...row, Time: 1, "Rail Pressure (psi)": 2400}).join(",");
  const result = parseSourceMeasurements(text);
  assert.equal(result.interpretation.changedFromReleasedDispatch, true);
  assert.deepEqual(result.channels.find(channel => channel.key === "rail_pressure")?.values, [2200, null]);
});
