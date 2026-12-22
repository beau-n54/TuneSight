# A02 BM3 logger-dispatch correction — review record

**Date:** 1 November 2026 (Australia/Brisbane). **State:** prepared locally for review; not committed, pushed, deployed or ratified. Beau authorised A02 implementation and validation only. No other backlog item is activated.

**Baseline:** remote `main` and the GitHub connector independently matched `8b0b413094701c891ee09a2563d8ee9e63d8ec62`. The isolated branch is `codex/a02-bm3-dispatch`. Existing modified files, stashes, historical audit records and worktrees are preserved.

**Revision 2, 1 November 2026:** Beau rejected the first candidate's shared-layout rejection and unrelated route changes. This record describes the revised candidate. The original review and source snapshots are preserved under [historical/rejected-selection](historical/rejected-selection/README.md); the original `evidence/` directory remains historical validation of that rejected candidate. Current results are in [revision-2/validation.json](revision-2/validation.json). Nothing is approved for release by these records.

**Final verification, 1 November 2026 (AEST):** the unchanged revised candidate builds and passes fresh populated MHD browser checks. The 476-test result is retained. Fresh-source disputed-channel checks pass, but a synthetic admitted stored-result case retains a conflicting historical summary value. The requested guarantee across **all** Analysis paths is therefore not established; this is a review hold, not an unconditional release-ready result. See [final verification](final-verification/validation.json) and the [stored-result counterexample](final-verification/stored-boundary.json). No implementation was changed during final verification.

## Reproduction and correction

**Bounded hold clarification, 1 November 2026:** the [four-render before/after comparison](bounded-comparison/README.md) now separates the unchanged historical result from A02's changed fresh interpretation. Original BM3 changes from absent source boost to a 10 psi chart while stored average remains 22; conflicting boost changes from chart/stored agreement at 22 to correctly withheld fresh boost with stored 22 still visible. Stored findings and provenance are identical. The visible disagreement is therefore not identical before/after. The hold is specifically on **A02-affected current-source/historical-result combinations**, not the verified fresh-source parser or unchanged authentic MHD journeys. The [separate stored-result issue](stored-result-issue.md) records reproduction, conditional impact and a proposed response-only guard requiring approval before any implementation.

The 31 October audit's D02/A02 input is a **synthetic contract fixture**, not a Production log. The exact six headers are `Time`, `RPM`, `Boost (psi)`, `Boost Target (psi)`, `Pedal Position (%)`, `Wastegate (%)`. The unchanged baseline routes it to MHD because the old detector searches case-insensitive substrings and tests MHD first. Direct BM3 translation reads all four measurements; automatic dispatch loses them.

| Measurement | Unit under the existing contract | Baseline direct BM3 | Baseline automatic | Candidate direct and automatic |
|---|---|---:|---|---:|
| Boost | psi | 10 | null | 10 |
| Target | psi | 12 | null | 12 |
| Accelerator pedal | % | 95 | null | 95 |
| Wastegate duty | % | 60 | null | 60 |

The [original before receipt](evidence/baseline-collision.json), [revised compatibility receipt](revision-2/compatibility.json) and regression tests preserve the evidence. The tests verify existing Analysis channel names, source-header associations, units, aligned values and exact source intervals. Pedal is not relabelled as throttle plate.

## Source-selection contract

The only runtime edit is [lib/logging/translator.ts](../../../../lib/logging/translator.ts). It reuses the existing [channel recognition](../../../../lib/logging/channelRecognition.ts), [MHD](../../../../lib/logging/mhd.ts), [BM3](../../../../lib/logging/bm3.ts) and missing-core calculation. Alias dictionaries, numeric readers, units and strict CSV validation are unchanged. The exact released-baseline diff is saved as [translator.diff](revision-2/translator.diff).

1. Preserve the released first-row route hints and priority exactly, including their existing limitations. The correction runs only after those hints select MHD or BM3. A generic `time`, `rpm` or engine-speed alias cannot displace xHP, Dimsport or ProTool. `Boost Pressure Actual` retains the released BM3 substring classification and incomplete measurements; this separate routing limitation is not fixed here.
2. Require existing exact BM3 aliases for all three quantities: boost, target and accelerator pedal. Without that signature, keep the released translator. The signature describes a channel contract, not a physical logger identity.
3. If the released MHD choice also recognises all three quantities, retain MHD. Otherwise use the existing BM3 translator. This resolves the original collision while preserving the demonstrated complete shared layout. No values from different translators are merged.
4. Within this bounded resolution, compare every physical translated field on every row. Distinct finite readings for the same field invalidate that observation only. Multiple aliases accepted by either existing contract also retain a null observation, including equal or empty competing aliases. Recalculate legacy throttle fallback, boost error and missing-core metadata after invalidation. Analysis's existing null/blocker and qualification path remains responsible for incomplete evidence.
5. An empty opposing column, or an opposing alias for a different quantity, does not reject the log. An alias unsupported by the selected translator stays unassigned and its measurement remains unavailable. For example, the BM3 fixture plus `Ethanol Content (Active) (%)` retains its usable core path, but that MHD-only ethanol column is not translated. This limitation is explicit in header evidence and the existing missing-channel blocker; no hybrid translator is introduced.
6. Numeric gaps, non-finite values, unsupported units and duplicate CSV headers keep their existing protections. No interpolation, zero filling or new unit inference is introduced. Later-row contradictions are checked within the first-row-selected contract; heterogeneous arrays do not gain new source-selection support.

`platform` identifies the selected existing translation contract. It does not independently verify logger, vehicle, ECU, ROM or installed-cylinder identity. The complete shared layout remains `mhd` solely to preserve released behaviour. Tests compare both translators' entire rows, derived values, confidence, headers, row counts, missing-core metadata and physical source-header mappings. The complete shared Analysis projection, including units, blockers and source evidence, is identical to the released baseline by structural comparison and hash. A richer shared fixture covers context channels, pressure distinctions, pedal/plate distinctions, AFR/lambda, Fahrenheit conversion, ethanol, eight cylinder channels and gaps.

| Case | Released baseline | Rejected candidate | Revision 2 |
|---|---|---|---|
| Original synthetic BM3 four values | MHD; four nulls | BM3; 10/12/95/60 | BM3; 10/12/95/60 |
| Complete shared layout | Usable MHD contract; 10/12/95/60 | Unsupported; no rows | Entire released Analysis output preserved |
| Gear plus MHD engine-speed alias | xHP stub | MHD partial | xHP stub, unchanged |
| Manifold Pressure plus BM3 engine-speed alias | Dimsport stub | BM3 partial | Dimsport stub, unchanged |
| ProTool plus lowercase time/rpm | ProTool stub | MHD partial | ProTool stub, unchanged |
| Isolated Wastegate (%) with Time/RPM | Unknown | BM3 partial | Unknown, unchanged |
| Boost Pressure Actual | BM3 partial | ProTool stub | Released BM3 partial; known limitation retained |
| BM3 plus empty MHD boost column | MHD partial | Unsupported | BM3 usable; four values retained |
| BM3 plus MHD-only ethanol column | MHD partial | Unsupported | BM3 usable core; ethanol unassigned/unavailable |
| BM3 boost 10 plus MHD boost 22 | MHD reads 22, loses other BM3 fields | Unsupported | Disputed boost/error null; target/pedal/wastegate retained; incomplete qualification |

## Validation evidence

| Check | Result |
|---|---|
| New regressions against unchanged baseline | 38 cases: 19 pass / 19 fail, including the reproduced collision |
| Revised new regressions | 43/43 pass; real dispatcher and CSV-to-Analysis propagation |
| Focused logging, logs, all Analysis, shared shell and affected security checks | 476/476 pass; zero skipped |
| Locked dependency installation | Prior clean `npm ci --no-audit --no-fund` reused; manifests and lockfile unchanged |
| Route types / TypeScript | `next typegen` and `tsc --noEmit --incremental false` pass |
| Lint | Full-repository ESLint passes |
| Production build | Final-verification default Next 16.4.1 Turbopack build passes, build ID `d4SsueAOn_H38rR7oyJmK`; served locally and freshly browser-tested. The earlier revision-2 CSS-worker attempts remain historical evidence |
| Local sample corpus | Seven copies / five unique file hashes; full parsed-output or rejection hashes match the baseline |
| Original owned files | Authenticated downloads of two MHD exports (123 and 144 rows) and one unsupported preset; complete parsed-output or rejection hashes match the baseline |

Current commands, hashes and results are in [revision-2 validation](revision-2/validation.json). The [original validation](evidence/validation.json) is historical and does not validate the revised implementation. Existing middleware-deprecation and Node module-type notices remain; no configuration change was made to silence them.

### Corpus and provenance limits

[Rerun local corpus validation](revision-2/local-corpus-validation.json) identifies source bytes by SHA-256 without copying private filenames, metadata, raw data or subscriber identifiers into the repository.

- Two identical local BM3 export-formatted copies contain 67 data rows and a repeated `(RAM) Boost Setpoint[-]` header. Both baseline and candidate reject the source as ambiguous before dispatch. No duplicate column, damaged unit label or metadata trailer was silently repaired. This is negative real-file evidence, not positive supported BM3 acceptance; acquisition provenance is unverified.
- Three other local MHD-layout copies comprise two unique byte sources (360 and 200 rows). Their acquisition history is unverified. All available measurements and existing unit/alias blockers are unchanged.
- One 151-row MHD file is explicitly marked simulated. One 500-row local showcase is not physical vehicle validation. Both retain their baseline parsing results.
- The exact audit collision and all new repeatable MHD/BM3 journey tests use synthetic rows. Christos's files have not arrived. No universal MHD/BM3 export-version acceptance or new physical-car validation is asserted.

The [rerun owned-source comparison](revision-2/owned-source-validation.json) uses original files previously retrieved from the application's owner-checked download links. The 123-row and 144-row files contain MHD version metadata and preserve all 21 available channel mappings and values; they are **not BM3-positive evidence**. The third downloaded source is a one-column preset and remains rejected. Original byte hashes and complete result hashes are recorded without raw files, record IDs, filenames, VINs or signed URLs. Owned-record custody does not independently prove physical acquisition circumstances.

### Browser verification

The [fresh browser verification](final-verification/browser-verification.json) supersedes the earlier execution gap for revision 2; the [original browser record](evidence/browser-verification.json) and revision-2 receipts remain dated historical records. The fresh Production build was served on localhost:3102, and its exact build ID was present in the served HTML. All 643 captured source/test/configuration input hashes remained unchanged through the build and browser run. The [source manifest](final-verification/source-inputs.json) has aggregate SHA-256 `a60a5e2ffe99e0f9223a0419cbb20b2649bbba25e6139892a79c03577d9ef4a9`; `lib/logging/translator.ts` remains `34b58577b02671880b439ff090b55eb14b50de7d2ea5f061e4dc8bd8d64646ba`.

Fresh authenticated, populated checks used the same owned 123- and 144-row original MHD exports already identified by byte hashes in the [owned-source comparison](revision-2/owned-source-validation.json). Both loaded with 21 available channel mappings. The 123-row page switched from whole-log to Individual Pull: 47 samples, original rows 42–88, 3,094–5,812 RPM and 6.33 seconds. The 144-row page expanded recorded run/gear intervals and selected fourth gear: 24 samples, original rows 103–126, 15.025–18.228 seconds and 5,344–6,516 RPM. Populated line charts, source selection, Summary/Telemetry/Evidence/Calibration Context navigation and the approved stacked full-width sections were observed. Sanitised screenshots are listed in the receipt. Calibration Context still showed source available, 21 observed channels, Evidence unavailable and relationships not evaluated.

These are bounded desktop checks, not a pixel-perfect/mobile or universal UI certification. No supported authentic BM3 browser source was established; its positive journey evidence is the controlled synthetic parser-to-Analysis regression. Production dashboard/garage access was observed only as an authenticated reference, not verification of an A02 deployment. No upload, explicit reprocess action, subscriber write or record replacement occurred. Passing compilation is not treated as proof of visual preservation.

### Disputed-channel verification and remaining review hold

The [20 fresh-source cases](final-verification/conflict-paths.json) exercise boost, target, accelerator pedal, wastegate duty and rail pressure, with all rows disputed or one disputed row, through N54 and B58 Analysis. The real dispatcher, CSV/source parser, recovered workspace, engine, factual ranges/events, availability calculation, actual graph definitions/resolver and real Analysis server rendering are used. Only authentication and read-only database/source I/O are mocked. Disputed observations remain null/absent, derived boost error and dependent comparisons are unavailable, affected diagnostic checks are blocked, and graphs do not reintroduce the conflicting observations. Sample metadata correctly reports zero/unavailable or seven finite observations with a retained gap. All-conflict metric cards show interpretation unavailable. These are synthetic checks, separate from the authentic MHD browser observations and the unchanged 476-test result.

The [separate stored-result probe](final-verification/stored-boundary.json) exercises actual admission/provenance and page rendering with the existing supported legacy lifecycle shape. Its synthetic source contains `Boost (psi)=10` and `Boost Mean PSI=22`; an owned, N54-qualified authoritative historical summary stores average boost 22. The released baseline reads source boost 22 and renders stored average 22.00. Revision 2 correctly withholds source boost, but the unchanged authoritative-summary path still renders 22.00 in **Whole-log Average Boost (psi)** and labels the result as qualified stored analysis. This proves a source-versus-stored divergence can remain visible; it does not establish that an actual subscriber record has that condition.

The fresh-source checks pass, but the stronger requested “no contradictory value anywhere in Analysis” criterion does **not** pass for this admitted stored-result case. A02 cannot be described as unconditionally release-ready against that criterion. Existing stored-result authority has intentionally been preserved; no UI, authority control, historical result, source or parser support was changed to hide the finding. Bob and Beau must review this explicit persistence boundary before release disposition. Any corrective presentation/selection work or durable reprocessing requires separate authority; none is included here.

## Persistence and later reprocessing

The correction affects dispatch when source bytes are translated: the normal upload processing path and the read-only Analysis source projection. After a separately approved release, a fresh read of an accessible, affected supported source can show corrected measurements without rewriting its stored result.

Previously persisted processing outcomes, derived summaries and authoritative Evidence are **not retroactively corrected**. Logs affected by the old collision may need a separately authorised, ownership-checked source reprocessing/re-derivation package to update those durable results. No affected-subscriber census, migration, backfill, automatic retry, forced read-only reprocess action or record mutation is included here. A changed display must not be mistaken for a corrected historical durable result.

Authentication, ownership, RLS, immutable source bytes, evidence qualification, authority/promotion and stored-result selection remain unchanged. Existing Security/Trust acceptance retains its recorded scope.

## Review boundary

- No application page/component, style, label, navigation, control, dependency, configuration, schema or migration changed. The approved stacked full-width Analysis sections remain source-identical to the released baseline.
- A02's revised dispatcher and bounded fresh-source checks pass locally, **pending review of the reproduced stored-result divergence and separate release authority**. The all-Analysis withholding criterion remains open. It is not Production-closed.
- A01 remains closed only within its approved Next advisory scope. Development advisories, the previously reproduced local evidence-loading issue and existing Calibration restoration warning remain open; A02 does not claim to fix them.
- Ambiguous/shared layouts, unsupported aliases/units, malformed authentic exports and acquisition-provenance gaps remain qualified limitations. Obtaining authentic positive samples is a later acceptance need, not evidence supplied by these fixtures.
- No ratification ID is allocated or reused, and no existing ratification is broadened.

The [current artifact manifest](revision-2/artifact-manifest.json) and [current review validation](revision-2/review-validation.json) record revised evidence hashes, the change boundary, preserved work and link/hash checks. Original evidence and its manifest remain unchanged historical records.

The [final-verification manifest](final-verification/artifact-manifest.json) and [final review validation](final-verification/review-validation.json) add the fresh build/browser evidence, source hashes, synthetic path checks and stored-result counterexample. Evidence-integrity checks passing must not be confused with the failed all-Analysis withholding criterion.

The [bounded-comparison manifest](bounded-comparison/artifact-manifest.json) and [latest review integrity](bounded-comparison/review-validation.json) record the additional comparison only. Earlier manifests remain unchanged dated records. The A02 implementation, tests and all 643 captured application/test/configuration inputs remain identical; completed validation is reused.
