## Release status — 22 December 2026

**A02 released and verified; closed only within the approved dispatch and read-time consistency scope.** See the [final receipt](release-2026-12-22/RELEASE-RECORD.md) for application commit, exact Production mapping, smoke results and open limitations. The body below is the preserved **1 November pre-release review**, not current release authority or deployment status. Its [byte-exact original](release-2026-12-22/historical/review-at-release.md) and all earlier validation remain dated history. Authentic positive BM3 acceptance, durable historical-result follow-up and assessed unpatched advisories remain open. No other package is started.

---

# A02 BM3 logger-dispatch correction — current review record

**1 November 2026 (AEST): prepared locally for review only.** The revised parser is unchanged. Beau has now authorised and the candidate implements the narrow read-time Analysis consistency correction needed for affected source/historical-result combinations. It resolves the demonstrated current-view disagreement without changing historical records. No release, commit, push or deployment is authorised or performed.

Read the [current behavior, before/after table and evidence](consistency/README.md), [separate correction diff](consistency/read-time-consistency.diff) and [validation receipt](consistency/validation.json). All 493 affected regressions, type-check, full lint, fresh Production build and bounded populated authentic MHD browser checks pass. Synthetic BM3 evidence remains distinct; no authentic supported BM3 acceptance is claimed.

Baseline and branch remain `8b0b413094701c891ee09a2563d8ee9e63d8ec62` / `codex/a02-bm3-dispatch`. The last verified remote checkpoint remains recorded; no integration or release is attempted. The latest build is **WuDvnsegThrFTLV2baq9o**, bound to the [645-file manifest](consistency/source-inputs.json). All unrelated files, stashes and historical worktrees remain preserved.

## Separately identifiable changes

- Unchanged revised [translator diff](revision-2/translator.diff): preserves released route hints and usable shared layouts, recovers the original synthetic BM3 10 psi boost / 12 psi target / 95% pedal / 60% wastegate, and retains channel-level conflict and strict CSV protections. The detailed contract and compatibility table remain in the [dated pre-consistency review](pre-consistency-review.md#source-selection-contract).
- [Source interpretation evidence](../../../../lib/analysis/sourceInterpretation.ts) and [source parser integration](../../../../lib/analysis/analysisCapabilities.ts): identify contract switches or changed source interpretation within A02's existing signature, never numeric coincidence with stored metrics.
- [Read-time recovery](../../../../lib/analysis/analysisWorkspace.ts) and [Analysis data selection](../../../../app/dashboard/vehicles/[id]/analysis/page.tsx): use the existing source-only factual projection and unavailable states when affected stored-result compatibility cannot be established. Incompatible stored diagnostics and new diagnostic inference are withheld. Immutable history and provenance remain available.
- [Source selection tests](../../../../lib/analysis/sourceInterpretation.test.ts) and [actual Analysis regressions](../../../../lib/analysis/analysisWorkspace.test.ts): verify current measurements, chart props/markup, metrics, dependent findings, missing-source and compatible history, ownership and non-mutation.

No visual redesign or change to layout, styling, typography, spacing, navigation, labels or controls was made. All rendering JSX and other UI files remain unchanged; only authorised selection of displayed data/findings changes. No dependency, configuration, migration, authentication/RLS or evidence-authority implementation changed.

## Historical records and remaining limits

The [pre-consistency review](pre-consistency-review.md), [revision-2 evidence](revision-2/validation.json), [earlier final verification](final-verification/README.md), [bounded comparison](bounded-comparison/README.md), [original rejected candidate](historical/rejected-selection/README.md) and their evidence files remain unchanged dated records. Their earlier hold and "translator-only" statements describe those earlier candidates. They do not describe the current authorised correction.

The [stored-result issue](stored-result-issue.md) retains its reproduction and broader follow-up scope; its demonstrated current-view hold is resolved locally, not in Production. Historical persisted results are not corrected and any durable reprocessing needs separate authority. Missing source keeps admitted history without fresh charts. Unaffected history retains existing behavior, not a new universal guarantee.

Christos's files remain unavailable. Malformed BM3 samples remain rejected, and no universal BM3 acceptance is claimed. A01 stays closed only in its recorded Next advisory scope; development advisories, the reproduced local evidence-loading issue and existing Calibration restoration warning remain open. No ratification ID is allocated or reused and no other implementation is started.
