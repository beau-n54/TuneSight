# A02 BM3 logger-dispatch correction — review record

**Date:** 1 November 2026 (Australia/Brisbane). **State:** prepared locally for review; not committed, pushed, deployed or ratified. Beau authorised A02 implementation and validation only. No other backlog item is activated.

**Baseline:** remote `main` and the GitHub connector independently matched `8b0b413094701c891ee09a2563d8ee9e63d8ec62`. The isolated branch is `codex/a02-bm3-dispatch`. Existing modified files, stashes, historical audit records and worktrees are preserved.

## Reproduction and correction

The 31 October audit's D02/A02 input is a **synthetic contract fixture**, not a Production log. The exact six headers are `Time`, `RPM`, `Boost (psi)`, `Boost Target (psi)`, `Pedal Position (%)`, `Wastegate (%)`. The unchanged baseline routes it to MHD because the old detector searches case-insensitive substrings and tests MHD first. Direct BM3 translation reads all four measurements; automatic dispatch loses them.

| Measurement | Unit under the existing contract | Baseline direct BM3 | Baseline automatic | Candidate direct and automatic |
|---|---|---:|---|---:|
| Boost | psi | 10 | null | 10 |
| Target | psi | 12 | null | 12 |
| Accelerator pedal | % | 95 | null | 95 |
| Wastegate duty | % | 60 | null | 60 |

The [before receipt](evidence/baseline-collision.json), [after receipt](evidence/corrected-collision.json) and new regression tests preserve the evidence. The tests also verify the existing Analysis channel names, source-header associations, units, aligned values and exact source intervals. Pedal is not relabelled as throttle plate.

## Source-selection contract

The only runtime edit is [lib/logging/translator.ts](../../../../lib/logging/translator.ts). It consumes the exact alias dictionaries already owned by [MHD](../../../../lib/logging/mhd.ts) and [BM3](../../../../lib/logging/bm3.ts); those dictionaries, value readers, units and strict CSV parser are unchanged.

1. Examine exact, case-sensitive header names across the input rows. No value, majority vote, substring, column order or translator priority establishes the selected contract.
2. A header present in both dictionaries is shared evidence and cannot distinguish them. Generic gear, load and ignition text does not displace a supported MHD/BM3 contract.
3. A layout with aliases exclusive to MHD and none exclusive to BM3 selects MHD; the symmetric rule selects BM3.
4. A layout with exclusive aliases from both contracts returns `unknown`, with no translated measurements. Null values in contradictory columns do not erase the conflict. Later-row conflicts cannot be hidden by first-row order.
5. Shared-only or unrecognised layouts do not gain an implemented translator. Existing unimplemented-source hints remain unsupported downstream. Logger/version metadata is not used to override the exact channel/unit contract or attest the physical producer.
6. Numeric gaps, non-finite input, unsupported units and duplicate aliases retain the existing null/error handling. Two aliases for the same measurement remain ambiguous even when values happen to agree. No interpolation, zero fill or unit inference is introduced.

`platform` in this path identifies the selected existing translation contract. It is not independently verified logger, vehicle, ECU, ROM or installed-cylinder identity. Shared modern layouts require further source-format evidence before broader support can be claimed; this package does not add aliases or relax CSV validation.

## Validation evidence

| Check | Result |
|---|---|
| New regressions against unchanged baseline | 38 cases: 19 pass / 19 fail, including the reproduced collision |
| New regressions after correction | 38/38 pass |
| Focused logging, logs, all Analysis, shared shell and affected security checks | 471/471 pass; zero skipped |
| Locked dependency installation | `npm ci --no-audit --no-fund`, 406 packages; manifests and lockfile unchanged |
| Route types / TypeScript | `next typegen` and `tsc --noEmit --incremental false` pass |
| Lint | Full-repository ESLint passes |
| Production build | Default Next 16.4.1 Turbopack build passes |
| Local sample corpus | Seven copies / five unique file hashes; full parsed-output or rejection hashes match the baseline |
| Original owned files | Authenticated downloads of two MHD exports (123 and 144 rows) and one unsupported preset; complete parsed-output or rejection hashes match the baseline |

Commands, file lists and sanitised results are retained under [evidence](evidence/validation.json). Existing middleware-deprecation and Node module-type notices remain; no configuration change was made to silence them.

### Corpus and provenance limits

[Local corpus validation](evidence/local-corpus-validation.json) identifies source bytes by SHA-256 without copying private filenames, metadata, raw data or subscriber identifiers into the repository.

- Two identical local BM3 export-formatted copies contain 67 data rows and a repeated `(RAM) Boost Setpoint[-]` header. Both baseline and candidate reject the source as ambiguous before dispatch. No duplicate column, damaged unit label or metadata trailer was silently repaired. This is negative real-file evidence, not positive supported BM3 acceptance; acquisition provenance is unverified.
- Three other local MHD-layout copies comprise two unique byte sources (360 and 200 rows). Their acquisition history is unverified. All available measurements and existing unit/alias blockers are unchanged.
- One 151-row MHD file is explicitly marked simulated. One 500-row local showcase is not physical vehicle validation. Both retain their baseline parsing results.
- The exact audit collision and all new repeatable MHD/BM3 journey tests use synthetic rows. Christos's files have not arrived. No universal MHD/BM3 export-version acceptance or new physical-car validation is asserted.

Additional [original owned-source evidence](evidence/owned-source-validation.json) came from the application's existing owner-checked download links. The 123-row and 144-row files both contain MHD version metadata and preserve all 21 available channel mappings and values; they are **not BM3-positive evidence**. The third downloaded source is a one-column preset rather than a supported numeric log and remains rejected. Original byte hashes and complete result hashes are recorded, without raw files, record IDs, filenames, VINs or signed URLs. Retrieval from an owned original record is stronger custody evidence than an unverified local copy, but does not independently prove physical acquisition circumstances.

### Browser verification

See [browser verification](evidence/browser-verification.json) for the final observations and limits. The built candidate ran on localhost:3102 using the existing authenticated browser session. The 123-row MHD source populated Summary and telemetry; Individual Pull selected exactly 47 samples, rows 42–88. Explicit selection of the older MHD source populated 144 samples; the recorded-run/gear disclosure showed the existing third/fourth-gear intervals, and fourth-gear selection showed exactly 24 samples, rows 103–126. Summary, telemetry, Evidence and Calibration Context navigation retained the existing desktop appearance and full-width sections. The Calibration Context still reports Evidence unavailable / relationships not evaluated, preserving the previously reproduced local limitation.

These are bounded desktop checks, not a pixel-perfect/mobile or universal UI certification. No supported authentic BM3 browser source was established; its positive journey evidence is the controlled synthetic parser-to-Analysis regression. Production dashboard/garage access was observed only as an authenticated reference, not verification of an A02 deployment. No upload, explicit reprocess action, subscriber write or record replacement occurred. Passing compilation is not treated as proof of visual preservation.

## Persistence and later reprocessing

The correction affects dispatch when source bytes are translated: the normal upload processing path and the read-only Analysis source projection. After a separately approved release, a fresh read of an accessible, affected supported source can show corrected measurements without rewriting its stored result.

Previously persisted processing outcomes, derived summaries and authoritative Evidence are **not retroactively corrected**. Logs affected by the old collision may need a separately authorised, ownership-checked source reprocessing/re-derivation package to update those durable results. No affected-subscriber census, migration, backfill, automatic retry, forced read-only reprocess action or record mutation is included here. A changed display must not be mistaken for a corrected historical durable result.

Authentication, ownership, RLS, immutable source bytes, evidence qualification, authority/promotion and stored-result selection remain unchanged. Existing Security/Trust acceptance retains its recorded scope.

## Review boundary

- No application page/component, style, label, navigation, control, dependency, configuration, schema or migration changed. The approved stacked full-width Analysis sections remain source-identical to the released baseline.
- A02 is implemented and validated locally within the reproduced dispatch scope, **pending review and separate release authority**. It is not Production-closed.
- A01 remains closed only within its approved Next advisory scope. Development advisories, the previously reproduced local evidence-loading issue and existing Calibration restoration warning remain open; A02 does not claim to fix them.
- Ambiguous/shared layouts, unsupported aliases/units, malformed authentic exports and acquisition-provenance gaps remain qualified limitations. Obtaining authentic positive samples is a later acceptance need, not evidence supplied by these fixtures.
- No ratification ID is allocated or reused, and no existing ratification is broadened.

The [artifact manifest](evidence/artifact-manifest.json) records hashes of the review evidence. [Final validation](evidence/review-validation.json) records the change boundary, preserved work and link/hash checks.
