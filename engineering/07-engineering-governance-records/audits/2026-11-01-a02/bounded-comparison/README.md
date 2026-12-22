# A02 bounded stored-result comparison — 1 November 2026

**Conclusion:** the stored-result pathway predates A02 and is unchanged, but the visible disagreement is **not identical** before and after. Corrected fresh parsing can expose a numeric or availability disagreement with an admitted historical summary. The hold is limited to mixed current-source/historical-result Analysis views for A02-affected sources. It is not a finding that the revised translator invents values, mutates results, breaks the authentic MHD samples or requires a parser rollback.

The [separate stored-result issue](../stored-result-issue.md) records impact and a proposed response-only follow-up. No follow-up implementation is authorised or performed.

## Controlled method and exact candidate

The [executable comparison](compare.mjs) performs four isolated synthetic real-page renders: two sources, each under released baseline `8b0b413094701c891ee09a2563d8ee9e63d8ec62` and unchanged A02 revision 2. Only the dispatcher implementation differs in the in-memory module loader; the other application sources are identical. It uses the existing test harness with read-only authentication/database/source boundaries, actual admission/provenance code, actual page-selected chart props, actual chart definitions/resolver, and real rendered inspection-panel and summary/finding markup. No `reprocess` query, external service, subscriber access or write occurs. This is controlled server-render/graph-data evidence, not a new browser or physical-file acceptance run.

All 643 files in the [completed verification source manifest](../final-verification/source-inputs.json) remain unchanged. Aggregate SHA-256: `a60a5e2ffe99e0f9223a0419cbb20b2649bbba25e6139892a79c03577d9ef4a9`. Revised `translator.ts`: `34b58577b02671880b439ff090b55eb14b50de7d2ea5f061e4dc8bd8d64646ba`. The passing 476 tests, final 43-case rerun, type-check, lint, Production build and authentic MHD browser checks are reused; no broad suite is rerun.

Both sources contain eight rows, time 0–3.5 seconds, RPM 3,000–4,750. The original BM3 fixture has `Time,RPM,Boost (psi),Boost Target (psi),Pedal Position (%),Wastegate (%)`, with 10 psi, 12 psi, 95% and 60% on every row. The conflict fixture adds `Boost Mean PSI=22` on every row. Both are synthetic contract fixtures.

The **same admitted historical rows** are held byte-identical across all four runs. The selected owned, N54-qualified legacy result stores average/max boost 22 psi, with the same lifecycle/provenance shape as the prior counterexample. The fixture also retains the original two-row history used by the page harness, which renders a Cylinder Correction Trend. This is an admission/presentation counterexample: it does **not** claim that the released parser generated stored 22 from the six-header BM3 source, or that an actual subscriber has this record pairing. The complete fixtures and result hashes are in [comparison.json](comparison.json).

## Before/after comparison

“Unavailable” below means the channel is absent/null or the existing unavailable text is rendered; it never means zero. Measurements are listed as boost / target / pedal / wastegate.

| Surface | Original BM3 — released baseline | Original BM3 — revision 2 |
|---|---|---|
| Fresh parsing | MHD contract; unavailable / unavailable / unavailable / unavailable | BM3 contract; **10 psi / 12 psi / 95% / 60%** |
| Actual page chart data and rendered panels | RPM only; no boost/target/pedal/wastegate series | RPM, pedal 95%, boost 10 psi plus target 12 psi, wastegate 60%; no invented throttle-plate series |
| Stored metric cards | Average boost **22.00**, max **22.0** psi; target and max WGDC unavailable | **Identical stored cards**: 22.00/22.0 psi; target and max WGDC still unavailable |
| Fresh source findings | Zero source event intervals; boost-vs-target unavailable; no source acceleration window | One qualified target-relative observation: boost 2 psi below target, rows 0–7; displayed same-row difference −2.00 psi; source acceleration window observed. No fault or cause inferred |
| Stored findings/counts | Stored event count 0, pull count 0, pull quality Unknown; no primary result; no qualified correlation; existing warning summary and Historical-Comparison Cylinder Correction Trend | **Identical stored outputs**, including event/pull counts 0; these counts do not become counts of the fresh source observations |
| Newly exposed disagreement | Stored 22 already coexists with absent fresh boost — a pre-existing source-availability mismatch | **New finite disagreement: chart 10 versus stored 22.** Newly available target/WGDC charts coexist with unavailable stored metrics; fresh event/window evidence coexists with stored zero counts |

| Surface | Conflicting boost — released baseline | Conflicting boost — revision 2 |
|---|---|---|
| Fresh parsing | MHD contract; **22 psi / unavailable / unavailable / unavailable**; opposing BM3 boost 10 is not used | BM3 contract; **boost withheld / 12 psi / 95% / 60%**; conflicting boost/error remain unavailable |
| Actual page chart data and rendered panels | RPM and boost **22 psi** | RPM, pedal 95%, target **12 psi** and wastegate 60%. Boost Control panel contains the target series only: **no actual-boost trace** |
| Stored metric cards | Average/max boost **22.00/22.0 psi**; target and max WGDC unavailable | **Identical stored cards**, including retained boost 22 |
| Fresh source findings | No boost-vs-target finding; no acceleration window | Still no boost-vs-target finding or numerical difference; a pedal/RPM acceleration window is now observed. This is not a boost interpretation |
| Stored findings/counts | Same stored finding/count surfaces as above | **Identical stored outputs** |
| Newly exposed disagreement | Fresh boost chart and stored boost agree at 22, despite the unresolved second raw boost header | **New availability disagreement:** fresh boost is correctly withheld while the stored 22 remains displayed. Target/WGDC and source-window availability also diverge from the unchanged stored cards/counts |

The stored warning summary still says “No Significant Engineering Warnings” while the separately labelled Historical-Comparison Cylinder Correction Trend is available in all four renders. That existing distinction is unchanged by A02. This fixture has no stored boost-specific event/quick verdict; it does not establish arbitrary stored diagnostic correctness. The fresh original-BM3 observation is explicitly target-relative and qualified, not a newly proved fault.

## Provenance and version information

| Information | Released baseline | Revised candidate |
|---|---|---|
| Page result label | “Qualified stored analysis for the selected log.” | Unchanged |
| Source lineage disclosure | Prior stored result `result-first`; original bytes/results preserved; exact fresh-source SHA-256; eight source rows; `mhd` channel translator | Same result ID, source hash and preservation text; translator changes to `bm3`; channel blockers reflect corrected availability |
| Stored admission qualification, internal | `qualified-source-v1`, platform `n54` | Unchanged |
| Provenance, internal | `available`, classification `legacy_partial`, provenance contract `1.0`; same owner/vehicle/log/result association and raw-source path | Structurally identical |
| Recorded historical processing metadata | Logger platform, processing-contract version, started/completed timestamps all null | Unchanged |
| Link to current interpretation | No stored source-digest/dispatcher-revision binding in this legacy fixture; protocol/qualification labels do not identify an A02 parser revision | Still no binding or automatic stale-interpretation warning |

These labels distinguish stored results from fresh source inspection in general, but do not warn that this exact stored summary is incompatible with the current interpretation. The underlying admission checks verify ownership, authority/lifecycle and platform qualification; their unchanged success is not proof of semantic equality with freshly translated source.

## Narrow release disposition

A02 fixes the reproduced parser loss and preserves the completed compatibility evidence. It neither corrects historical results nor provides universal BM3 acceptance. Nevertheless, for the tested admitted historical-result pairing, A02 changes fresh measurements/charts while leaving the old summary in place. Therefore the “no new inconsistency” condition for recommending shipment with documentation alone is **not met**.

Retain a narrow review hold on **A02-affected current Analysis views with admitted historical results**. The smallest proposed remedy is a response-only compatibility/selection guard so current metric and source-dependent finding surfaces use the same qualified interpretation as current charts, with the historical result retained as history. Exact scope and approval requirements are in the [separate issue](../stored-result-issue.md). No parser, UI, authority, subscriber data or deployment change has been made here.

## Reproduction and evidence

Run from the repository root with the existing locked dependencies:

```text
node engineering/07-engineering-governance-records/audits/2026-11-01-a02/bounded-comparison/compare.mjs
```

The script writes only synthetic comparison evidence beside itself. [comparison.json](comparison.json) includes source/dispatcher/result hashes, all retained and unavailable channel values, exact chart series, source events, rendered surface text/hashes and internal provenance. The four matching synthetic page snapshots are:

- [Original BM3 — baseline](original-bm3-collision--released-baseline.html)
- [Original BM3 — candidate](original-bm3-collision--revision-2.html)
- [Conflicting boost — baseline](conflicting-boost--released-baseline.html)
- [Conflicting boost — candidate](conflicting-boost--revision-2.html)

They are static server-render snapshots; they are not standalone hydrated browser sessions. [Review integrity](review-validation.json) and the [artifact manifest](artifact-manifest.json) bind this comparison to the unchanged candidate and preserved earlier evidence.
