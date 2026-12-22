# Stored-result/current-source consistency — separate review issue

**Recorded:** 1 November 2026. **Original status:** reproduced with isolated synthetic data; proposed follow-up only at that checkpoint. See the subsequent authorised local disposition below. No backlog or ratification ID is allocated. This record does not broaden A02 or existing Security/Trust acceptance.

## Current disposition — 1 November 2026, after explicit approval

Beau subsequently approved only the narrow read-time selection correction. The [current candidate](consistency/README.md) implements and validates that scope while retaining the revised translator. Both exact counterexamples now use consistent fresh measurements or existing unavailable states across charts, metrics and dependent findings. Incompatible stored conclusions are withheld from the current view; all stored bytes, authority and provenance are preserved. The demonstrated hold is resolved locally pending review/release, not Production-closed.

The remainder of this document is the dated pre-approval reproduction and proposal. Its statements that implementation was unauthorised or the hold remained open apply to that earlier checkpoint and are superseded only by the bounded correction above. Broader historical reprocessing, durable source/version binding and population assessment remain separate and unauthorised. No ratification ID is allocated.

## Historical reproduction

The [bounded comparison](bounded-comparison/README.md) holds the same admitted owned N54-qualified legacy historical result and history constant while rendering the released baseline and unchanged A02 candidate. The selected stored result has average/max boost 22 psi, `qualified-source-v1` platform `n54`, and an admitted `legacy_unclassified` lifecycle with an owned raw-source path. Its derived provenance is `legacy_partial`; no exact parser-revision/source-digest compatibility is established.

1. Original BM3 synthetic source: `Time,RPM,Boost (psi),Boost Target (psi),Pedal Position (%),Wastegate (%)`, eight constant-measurement rows at 10 psi / 12 psi / 95% / 60%. Baseline fresh boost is unavailable; candidate fresh boost/chart is 10 psi. Stored average/max boost remain 22 psi in both.
2. Conflict source: add `Boost Mean PSI=22` to every row. Baseline fresh boost/chart and stored boost both show 22 psi. Candidate fresh boost is withheld and its chart trace is absent, while stored average/max boost still show 22 psi.
3. In both scenarios the candidate recovers target/pedal/wastegate and source acceleration windows. Stored target/WGDC cards and event/pull counts remain their prior unavailable/zero values. Stored finding components and provenance are unchanged.

The four real-page renders and exact hashes are in [comparison.json](bounded-comparison/comparison.json). The historical result is deliberately synthetic and admitted through the actual controls; it is not asserted to have been generated from the original six-header file by the baseline parser. No subscriber record was inspected, rewritten or reprocessed. Population prevalence remains unknown.

## Cause and impact

The existing [Analysis page](../../../../app/dashboard/vehicles/[id]/analysis/page.tsx) separately obtains an admitted historical summary and freshly parsed original source. For accessible source, current chart telemetry comes from the recovered source workspace. Current summary metrics and several diagnostic/count surfaces can still come from `storedSummary`. The same-row boost-minus-target card and contextual source observations are also fresh, even alongside the stored metric cards.

This is a pre-existing separation of interpretation paths. A02 does not change or corrupt the stored result, admission controls or findings. It **does** change the fresh interpretation, creating new displayed numeric/availability disagreements in the demonstrated pairings. Thus the issue cannot be dismissed as an identical before/after display. Nor is a pre-existing lack of stored-source binding evidence that the corrected parser itself is wrong.

A reader can encounter chart boost 10 psi next to a whole-log average of 22 psi, or withheld current boost next to retained stored boost. Freshly available target/WGDC and source event/window evidence can disagree in availability/count with stored surfaces. Existing lineage text identifies the prior result and source bytes but does not establish or warn about interpretation-version compatibility. The unchanged historical trend finding remains labelled Historical-Comparison; no new boost-specific stored diagnosis is demonstrated by this fixture.

## Smallest proposed follow-up

Keep the A02 translator unchanged. Add a **response-only compatibility/selection guard for A02-affected source/result pairs**, alongside the current Analysis result selection. For a pair whose historical result is not compatible with the current source interpretation:

- Use the existing freshly recovered, qualified source summary for current metric cards and source-dependent findings/counts so these agree with current charts. When a channel is disputed or a dependent conclusion is unqualified, use the existing unavailable/blocked behavior; do not fill missing values or retain an incompatible current metric.
- Apply the decision consistently to dependent current finding/event/summary surfaces, rather than fixing only the average-boost card. Compare like-for-like units, full-log ranges and derivation semantics; do not compare a whole-log average to an arbitrary single sample.
- Preserve the stored result, its authority, lineage and explicitly historical comparisons. Do not silently promote a recovered projection to persisted authority. Reuse the existing “Read-only view of the selected original source; stored results remain unchanged” distinction where the current view uses that projection.
- Bound the gate to demonstrably A02-affected interpretations; leave compatible shared layouts, unaffected MHD, unrelated logger routes and other backlog work unchanged. Exact compatibility signalling must be designed and reviewed before editing; generic protocol version `1.0` or `qualified-source-v1` is not an A02 parser-version check.

This is a proposal to adjust **Analysis selection/presentation behavior plus focused regressions**, not a claim that a one-line substitution is sufficient. It requires Beau's explicit approval because it changes which values/findings existing UI surfaces present, even if layout, labels, styles and controls are reused. No such change is made or authorised by this comparison. No redesign, dependency/configuration change, schema/migration, new universal translator or relaxed parser validation is proposed.

A later durable reprocessing or version-binding programme is separate. It would need explicit approval, ownership/evidence controls, source and semantic-version binding, immutable historical lineage and its own validation. It is not necessary to rewrite subscriber records to design the proposed response-only guard, and it must not be smuggled into that work.

## Proposed acceptance boundary

If a follow-up is approved, these exact four comparison cases should prove that fresh charts and current summary/dependent findings agree or are consistently withheld, while original stored bytes/authority remain identical. Cover compatible historical results and unchanged shared/MHD layouts so the guard does not indiscriminately discard valid stored evidence. The current 476 tests and build/browser evidence remain valid for the unchanged A02 candidate; only checks affected by an authorised follow-up would need rerunning.

Until that decision, retain the hold specifically on mixed current-source/historical-result views for A02-affected inputs. Fresh-source parsing remains verified; no universal BM3, historical-result correction, Production closure or release authority is inferred.
