import assert from "node:assert/strict";
import test from "node:test";
import { BM3_ALIASES, translateBm3Rows } from "./bm3.ts";
import { MHD_ALIASES, translateMhdRows } from "./mhd.ts";
import { translateLogRows } from "./translator.ts";
import { channelRecognition } from "./channelRecognition.ts";

// Synthetic contract fixtures. No fixture is claimed to be a physical-car export.
const bm3 = { Time: 0, RPM: 3000, "Boost (psi)": 10, "Boost Target (psi)": 12, "Pedal Position (%)": 95, "Wastegate (%)": 60 };
const mhd = { Time: 0, RPM: 3000, "Boost Mean PSI": 10, "Boost target (PSI)": 12, "Accel Ped. Pos. (%)": 95, "WGDC Bank 1 (%)": 60 };
const values = (row: Record<string, unknown>) => [row.boostPsi, row.boostTargetPsi, row.acceleratorPedal, row.wgdc];

test("A02 audit collision retains BM3 boost, target, pedal and wastegate through direct and automatic translation", () => {
  const direct = translateBm3Rows([bm3]), automatic = translateLogRows([bm3]);
  assert.deepEqual(values(direct.rows[0]), [10, 12, 95, 60]);
  assert.deepEqual(automatic, direct);
  assert.equal(automatic.rows[0].boostErrorPsi, 2);
});

for (const variant of [
  { platform: "mhd", row: mhd, translate: translateMhdRows },
  { platform: "bm3", row: bm3, translate: translateBm3Rows },
  { platform: "bm3", row: { Time: 0, "Engine Speed (RPM)": 3000, "Boost Pressure (psi)": 10, "Target Boost (psi)": 12, "Pedal Position (%)": 95, "WGDC[%]": 60 }, translate: translateBm3Rows },
  { platform: "mhd", row: { Time: 0, "Engine speed[1/min]": 3000, "(RAM) Boost (Pre-Throttle)[psig]": 10, "(RAM) Boost Pressure (Target)[psig]": 12, "Accel. Pedal[%]": 95, "WGDC[%]": 60 }, translate: translateMhdRows },
]) test(`${variant.platform}: supported layout is selected independently of generic hints and column order`, () => {
  for (const row of [variant.row, { ...variant.row, Gear: 3, "Load actual": 120, "Ignition Timing": 6 }, Object.fromEntries(Object.entries(variant.row).reverse())]) {
    const original = structuredClone(row);
    assert.equal(translateLogRows([row]).platform, variant.platform);
    assert.deepEqual(translateLogRows([row]), variant.translate([row]));
    assert.deepEqual(values(translateLogRows([row]).rows[0]), [10, 12, 95, 60]);
    assert.deepEqual(row, original);
  }
});

for (const [platform, base, translate, aliases] of [
  ["mhd", mhd, translateMhdRows, [MHD_ALIASES.boost, MHD_ALIASES.boostTarget, MHD_ALIASES.acceleratorPedal, MHD_ALIASES.wgdc]],
  ["bm3", bm3, translateBm3Rows, [BM3_ALIASES.boostPsi, BM3_ALIASES.boostTargetPsi, BM3_ALIASES.acceleratorPedal, BM3_ALIASES.wgdc]],
] as const) {
  const originalHeaders = Object.keys(base).slice(2);
  aliases.forEach((names, channel) => names.forEach(alias => test(`${platform}: exact ${alias} alias survives dispatch`, () => {
    const row: Record<string, unknown> = { ...base };
    const value = row[originalHeaders[channel]];
    delete row[originalHeaders[channel]];
    row[alias] = value;
    assert.deepEqual(translateLogRows([row]), translate([row]));
    assert.deepEqual(values(translateLogRows([row]).rows[0]), [10, 12, 95, 60]);
  })));
}

test("missing and invalid observations never choose another translator or become zero", () => {
  for (const bad of [null, undefined, "", " ", "bad", "10 psi", Infinity, NaN, true]) {
    const row = { ...bm3, "Boost (psi)": bad, "Boost Target (psi)": bad, "Pedal Position (%)": bad, "Wastegate (%)": bad };
    const result = translateLogRows([row]);
    assert.equal(result.platform, "bm3");
    assert.deepEqual(values(result.rows[0]), [null, null, null, null]);
    assert.deepEqual(result, translateBm3Rows([row]));
  }
  const zero = { ...bm3, "Boost (psi)": 0, "Boost Target (psi)": 0, "Pedal Position (%)": 0, "Wastegate (%)": 0 };
  assert.deepEqual(values(translateLogRows([zero]).rows[0]), [0, 0, 0, 0]);
});

test("conflicting aliases within one contract remain null, not a first-column winner", () => {
  for (const row of [{ ...bm3, "Boost Pressure (psi)": 22 }, { ...mhd, "Boost (PSI)": 22 }]) {
    const result = translateLogRows([row]);
    assert.notEqual(result.platform, "unknown");
    assert.equal(result.rows[0].boostPsi, null);
    assert.equal(result.rows[0].boostTargetPsi, 12);
  }
});

const shared = { Time: 0, RPM: 3000, "Boost (Pre-Throttle)[psig]": 10, "Boost pressure (Target)[psig]": 12, "Accel. Pedal[%]": 95, "WGDC[%]": 60 };

test("shared layout retains the released MHD contract and both translators' complete semantics", () => {
  const rich = { ...shared, "Throttle Angle[%]": 40, "HPFP Act.[psig]": 2200, "LPFP Act. (Raw)[psig]": 72, AFR: 12.5, Lambda: 0.85,
    "Ethanol Content[%]": 50, "IAT[F]": 104, "Gear[-]": 3, "Throttle Angle[°]": 30, "Boost (mani) (PSI)": -2,
    "(RAM) Boost (MAP)[psig]": 9, "(RAM) Boost Pressure (Manifold Target)[psig]": 11, "Rail pressure dev. (MPa)": -0.5,
    "Load actual (%)": 130, "Load req. (%)": 140, "Torque act. clutch (Nm)": 450, "MAF (g/s)": 200,
    ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`Ignition Timing Cyl. ${i + 1} (°)`, 6 + i])),
    ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`Cyl${i + 1} Timing Cor (*)`, -i])),
  };
  for (const rows of [[shared], [rich, { ...rich, Time: 1, "HPFP Act.[psig]": null, "IAT[F]": "bad" }]]) {
    const left = translateMhdRows(rows), right = translateBm3Rows(rows);
    // All fields, derived channels, nulls, confidence, headers, row counts and
    // core qualification agree. Only the existing contract label differs.
    assert.deepEqual({ ...left, platform: "contract" }, { ...right, platform: "contract" });
    // Analysis binds physical channels; legacy throttle and boost error are
    // derived values, already compared above, not source-header associations.
    const physicalFields = Object.keys(left.rows[0]).filter(field => field !== "throttle" && field !== "boostErrorPsi");
    assert.deepEqual(channelRecognition(Object.keys(rows[0]), "mhd", physicalFields),
      channelRecognition(Object.keys(rows[0]), "bm3", physicalFields));
    assert.deepEqual(translateLogRows(rows), left);
  }
});

test("empty opposing columns and overlap for different measurements do not veto a log", () => {
  for (const empty of [null, undefined, "", " "]) {
    const row = { ...bm3, "Boost Mean PSI": empty };
    assert.deepEqual(translateLogRows([row]), translateBm3Rows([row]));
  }
  for (const row of [{ ...bm3, "Ethanol Content (Active) (%)": 50 }, { ...shared, "Lambda Actual": 0.85 }]) {
    const result = translateLogRows([row]);
    assert.deepEqual(values(result.rows[0]), [10, 12, 95, 60]);
    assert.deepEqual(result.missingCoreChannels, []);
  }
  for (const row of [{ ...bm3, ...mhd }, { ...mhd, ...bm3 }]) assert.deepEqual(translateLogRows([row]), translateMhdRows([row]));
});

test("actual contradictions invalidate only the disputed channel and its derived values", () => {
  for (const row of [{ ...bm3, "Boost Mean PSI": 22 }, { "Boost Mean PSI": 22, ...bm3 }]) {
    const rows = [bm3, row];
    const result = translateLogRows(rows);
    assert.equal(result.platform, "bm3");
    assert.deepEqual(result.rows[0], translateBm3Rows([bm3]).rows[0]);
    assert.deepEqual(values(result.rows[1]), [null, 12, 95, 60]);
    assert.equal(result.rows[1].boostErrorPsi, null);
  }
  const pedal = translateLogRows([{ ...bm3, "Accel Ped. Pos. (%)": 40 }]);
  assert.equal(pedal.rows[0].acceleratorPedal, null);
  assert.equal(pedal.rows[0].throttle, null);
  assert(pedal.missingCoreChannels.includes("throttle"));
  const plate = { ...bm3, "Throttle Position (%)": 40 };
  assert.deepEqual(translateLogRows([plate]), translateBm3Rows([plate]));
  const optional = translateLogRows([{ ...bm3, "Rail Pressure (psi)": 2200, "Rail pressure (PSI)": 2400 }]);
  assert.equal(optional.rows[0].railPressure, null);
  assert.deepEqual(values(optional.rows[0]), [10, 12, 95, 60]);
  assert.deepEqual(optional.missingCoreChannels, []);
});

test("selecting another contract never repairs an ambiguous channel, including equal or empty aliases", () => {
  for (const extra of [10, 22, null]) {
    const row = { ...shared, "Boost Mean PSI": extra };
    const result = translateLogRows([row]);
    assert.equal(result.rows[0].boostPsi, null);
    assert.equal(result.rows[0].boostErrorPsi, null);
    assert.deepEqual(values(result.rows[0]).slice(1), [12, 95, 60]);
  }
});

test("unsupported units and substring lookalikes retain baseline classification without gaining values", () => {
  for (const row of [
    { Time: 0, RPM: 3000, "BOOST (psi)": 10, "boost target (psi)": 12, "Pedal Position (ratio)": 0.95, "Wastegate (V)": 5 },
    { Time: 0, RPM: 3000, "Boost (kPa)": 10, "Boost Target (bar)": 12, "Pedal Position": 95, WGDC: 60 },
    { Time: 0, RPM: 3000, "backup Boost Mean PSI": 10, "unqualified Boost Pressure": 10 },
  ]) {
    assert.deepEqual(translateLogRows([row]), translateMhdRows([row]));
    assert.deepEqual(values(translateLogRows([row]).rows[0]), [null, null, null, null]);
  }
  assert.equal(translateLogRows([]).platform, "unknown");
});

test("mixed fallback and generic aliases preserve released routing, including its known substring limitation", () => {
  for (const [row, platform] of [
    [{ Gear: 3 }, "xhp"], [{ Time: 0, Gear: 3, "Engine speed[1/min]": 3000 }, "xhp"],
    [{ "Manifold Pressure": 10 }, "dimsport"], [{ Time: 0, "Manifold Pressure": 10, "Engine Speed (RPM)": 3000 }, "dimsport"],
    [{ ProTool: "log", time: 0, rpm: 3000 }, "protool"],
    [{ Time: 0, RPM: 3000, "Wastegate (%)": 60 }, "unknown"],
    [{ Time: 0, RPM: 3000 }, "unknown"],
  ] as const) {
    const result = translateLogRows([row]);
    assert.equal(result.platform, platform);
    assert.deepEqual(result.rows, []);
  }
  const oldCollision = { "Boost Pressure Actual": 10, "Engine Speed (RPM)": 3000 };
  assert.deepEqual(translateLogRows([oldCollision]), translateBm3Rows([oldCollision]));
  for (const alias of ["time", "rpm", "Engine speed[1/min]", "Engine Speed (RPM)"]) {
    for (const [hint, platform] of [["Gear", "xhp"], ["Manifold Pressure", "dimsport"], ["ProTool", "protool"]]) {
      assert.equal(translateLogRows([{ [hint]: 3, [alias]: 1 }]).platform, platform);
    }
  }
});
