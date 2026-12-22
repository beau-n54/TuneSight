# A02 release preflight — 22 December 2026 (AEST)

**Release recommendation: ready for A02-only release review within the recorded limitations.** The unchanged candidate passes the refreshed focused checks, local Production build and now the bounded authenticated populated MHD browser checks. The user completed local sign-in; both original examples were checked against the exact candidate below. No new A02 regression was observed. The [completed browser receipt](browser-verification.json) supersedes the [initial authentication hold](browser-verification.initial-blocked.json). This recommendation does not close the open dependency advisories or authorise release.

This receipt is preflight evidence, not release approval, a commit, deployment, security ratification or A02 closure. No application, dependency, configuration, migration, visual UI or subscriber-data changes were made. Only this new dated evidence directory is added. Existing source changes, earlier evidence, six unrelated worktrees, 38 protected files and the stash are preserved.

## Candidate and deployment

- Branch: `codex/a02-bm3-dispatch`; uncommitted candidate at base `8b0b413094701c891ee09a2563d8ee9e63d8ec62`.
- Fresh read-only remote-main query returns that same full commit. No A02 integration or release has occurred.
- Current Vercel deployment: [`9h9ffpbSz5j7RUTmp9bvkM1tnS5w`](https://vercel.com/beau-n54s-projects/tunesight/9h9ffpbSz5j7RUTmp9bvkM1tnS5w), Ready / Production / Current, from that exact commit. The dashboard lists canonical `tunesight-beta.vercel.app` and immutable `tunesight-g17z2jk01-beau-n54s-projects.vercel.app` on this deployment.
- This remains the A01 documentation deployment, separate from the verified A01 application release `d0b8d17a5a7a7d541a83d7f6e79dff6c3a609ca3` / `8Yn19gxzdhs4SwTvatQqTyHCniPf`. No Production smoke or redeployment was performed in this preflight.
- [Integrity receipt](integrity.json): all 645 recorded source hashes, 102 historical evidence artifacts, five review-document hashes and 406 installed package manifest versions match. Nothing is staged. Aggregate source SHA-256: `1016a530dfc2409ab64312be714a90294ebcd8ea761f52fcd0f37e7dbb6d6381`.

| Source | SHA-256 |
|---|---|
| `lib/logging/translator.ts` | `34b58577b02671880b439ff090b55eb14b50de7d2ea5f061e4dc8bd8d64646ba` |
| `lib/analysis/sourceInterpretation.ts` | `447550414a3c2e6835c4d7e5bc7003a6d4b87b521b76c110d022d1b15fdcc482` |
| `lib/analysis/analysisCapabilities.ts` | `dbaa79433c1b41a3a8ed8892a7d5a1988a0be6ef1cb7e7f7f21350f1307d5f3f` |
| `lib/analysis/analysisWorkspace.ts` | `fb4f571f0322ab82cf1acda03ab0c9b123a600800f826fdd4e9fa0196f5c9283` |
| `app/dashboard/vehicles/[id]/analysis/page.tsx` | `57a468809f67e54030b0d631e0105a66b2e166d22e8f2c7a810e4295ac96282a` |

The [complete source manifest](source-inputs.json) also binds dependencies, tests and presentation source. The [November consistency diff](../consistency/read-time-consistency.diff) and [revised translator diff](../revision-2/translator.diff) remain the review diffs. Their implementation is unchanged. The existing approved presentation tail remains SHA-256 `0db7d0bfe96ad9287c4d003b1a6e4273106c9d843b4d0f77b89f5533e111d6bb`; there is no new visual UI change.

## Production advisories — separate disposition

Fresh `npm audit --omit=dev --json` exits 1: **three vulnerable dependency nodes (one high, two moderate), nine advisory entries**. This is not a clean audit. [Raw audit](production-audit.json), [vendor/applicability assessment](advisory-assessment.json) and [application/built-feature scan](feature-scan.json) preserve the evidence.

All seven new Next entries include locked 16.4.1; their vendor-patched 16.x version is 16.4.5. The following are applicability findings, not claims that the dependencies were fixed:

| Vendor advisory | Required condition and current assessment |
|---|---|
| [mfr8-8qww-v76h](https://github.com/vercel/next.js/security/advisories/GHSA-mfr8-8qww-v76h) | Root-param-dependent `use cache` through `unstable_cache` plus concurrent fills. Those application features are absent. |
| [vc7v-qv4w-wrv8](https://github.com/vercel/next.js/security/advisories/GHSA-vc7v-qv4w-wrv8) | Nested `use cache` with delayed root-param metadata. No such directives/imports; built Cache Components is false. |
| [7qx7-33qx-rqx2](https://github.com/vercel/next.js/security/advisories/GHSA-7qx7-33qx-rqx2) | Self-hosted image optimizer processing attacker-supplied SVG. Production is Vercel-hosted; current image is a bundled PNG, SVG disabled, remote patterns empty. No general self-hosted safety claim. |
| [f3mh-rxg3-f5g2](https://github.com/vercel/next.js/security/advisories/GHSA-f3mh-rxg3-f5g2) | Sensitive `NextResponse` cookies on Edge route handlers/API routes. Built Edge functions list is empty; auth routes use Node. Middleware refresh is present but is distinct from the affected route-handler condition. |
| [pc58-hwjq-p385](https://github.com/vercel/next.js/security/advisories/GHSA-pc58-hwjq-p385) | Self-hosted unchanged upstream-response forwarding behind an HTTP/1.1 pipelining proxy. That deployment/application combination was not found. |
| [rhh4-g77r-r9qj](https://github.com/vercel/next.js/security/advisories/GHSA-rhh4-g77r-r9qj) | Binary arguments to `use cache`. No `use cache` directives found. |
| [vvgp-ww4w-46vf](https://github.com/vercel/next.js/security/advisories/GHSA-vvgp-ww4w-46vf) | Self-hosted Cache Components fallback-shell conditions. Cache Components is false; Production is Vercel-hosted. |
| [ws: 37g9-w4hg-h9qr](https://github.com/websockets/ws/security/advisories/GHSA-37g9-w4hg-h9qr) | Locked **8.22.0**, fixed **8.23.0**. Requires a connected vulnerable WebSocket peer. No app realtime subscription/direct `ws` path found; the installed Supabase factory selects native WebSocket on Node 24/browsers, with no custom `ws` transport. |
| [semver: rfgr-cjwv-66j6](https://github.com/npm/node-semver/security/advisories/GHSA-rfgr-cjwv-66j6) | Sharp's production **7.8.5**, fixed **7.8.6**. Requires untrusted range parsing. Inspected Sharp range parsing uses its trusted package engine range; no app range-input path found. |

**No application-reachable advisory blocker was demonstrated under the inspected configuration. All package findings remain open.** Static assessment is not an exploit test or universal reachability proof. Next itself recommends upgrading and emitted an advisory reminder during the build. A separately authorised minimal maintenance proposal is Next 16.4.5 with its required matching dependencies, `ws` 8.23.0 and Sharp's transitive `semver` 7.8.6; validate the resolved package before adopting it. npm's broader automatic Next 16.5.3 suggestion was not applied.

The [A01 closure](../../2026-10-31-a01/release/RELEASE-RECORD.md) remains limited to its three previous advisories. Vendor ranges for those end at Next 16.4.0; 16.4.1 remains their patch. React's separate server-package advisories were cross-checked against the Next-specific vendor ranges, not inferred from UI React 19.2.4. Existing development advisories remain open and were not broadly refreshed here.

## Runtime and build

[Runtime receipt](runtime-verification.json): Vercel's current project setting **24.x** and current deployment setting **24.x** were both observed, without saving settings. Local Node is **24.14.1**, npm **11.11.0**, Next **16.4.1**. Next/Sharp require Node >=20.9 and Supabase >=20; applicable production engine ranges accept Node 24. The sole incompatible lockfile artifact is an uninstalled optional Windows ia32 Sharp binary, irrelevant to local x64/Vercel Linux. No root `engines` or Vercel runtime override is present. Vercel manages runtime minor/patch updates; exact serving minor/patch was not exposed. See [Vercel's runtime documentation](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

Fresh default Turbopack `npm run build`: **exit 0**, TypeScript complete, 38 static pages and dynamic routes emitted. [Final log](production-build-final.log); [attempt history](build-attempts.json). An initial sandbox font-fetch failure was followed by a CSS-worker/cache failure. Failed generated output was preserved outside the worktree; a clean-cache compilation then completed, and the same-command retry passed after Next's advisory notice. No font/config/dependency/source workaround was used. Existing middleware deprecation remains.

[Served-build receipt](build-receipt.json): **`tBuK8aQ8PNkPjJ4jLfxKp`**, SHA-256 `160951cb03116b98c60e454caaea04895da7d7ca53c3126668ece1287897cdf5`, verified in HTTP-200 local served HTML. This is a new local build of the exact recorded source, not the November build or Production deployment.

## Focused validation and retained evidence

| Check | Result / evidence |
|---|---|
| Real dispatch, units, shared/mixed layouts, missing/conflicting values, CSV-to-Analysis, interpretation evidence | **48/48 pass**: [parser/dispatch log](focused-parser.tap). |
| Actual Analysis rendering: both counterexamples, equal numbers, modern provenance, compatible MHD/shared/direct BM3 history, missing-source states, invalid RPM, auth denial | **12/12 pass**: [Analysis log](focused-analysis.tap). Deep-frozen stored rows/source remain unchanged; incompatible current findings are suppressed. |
| Same original synthetic source and admitted historical rows, baseline/revised/current actual-page comparison | **Six renders pass**: [comparison](comparison.json), with linked HTML evidence. No subscriber I/O. |
| November full affected regressions / disputed-channel paths | Reused **493/493** and **20/20**, dated **1 November 2026**, from [prior validation](../consistency/validation.json). Inputs and installed package versions match; no exhaustive rerun. |
| Standalone type-check and lint | Reused passing **1 November** checks because their inputs are unchanged. Fresh Production build also ran TypeScript. |
| Authentic populated MHD browser refresh | **Pass, 22 December**: authenticated local in-app browser; both original 123-/144-row sources load populated line charts and 21 available channels. Pull and fourth-gear selections, return to the whole log, all six section links and the approved stacked layout pass. [Fresh browser receipt](browser-verification.json) and seven screenshots record the observations. [November browser receipt](../consistency/browser-verification.json) remains unchanged historical evidence. |

The 123-row example reports 38 source-event intervals and 42 chart events. Individual Pull selects **47 samples**, original rows **42–88**, **3,094–5,812 RPM**, **6.33 seconds**; Engineer View restores all 123 samples. The 144-row example reports 42 source-event intervals and 46 chart events. Fourth gear selects **24 samples**, rows **103–126**, **15.025–18.228 seconds**, **5,344–6,516 RPM**; Return to whole log restores all 144 samples. These match the November sample/selection observations. Both examples were selected from the existing owned-log control; no upload or reprocess action was used.

At the temporary **1532 × 900** desktop viewport, screenshots and DOM bounds confirm all six top-level sections share the same left edge/width and follow one another vertically. The existing chart grid remains within the full-width Telemetry section. The normal browser viewport was restored. This is bounded visual/interaction evidence, not pixel-perfect typography, mobile or universal UI certification; the captured screenshots are scaled. The browser tool returned no captured console errors/warnings. Raw MHD files were not newly downloaded or rehashed in this browser turn; their earlier byte-hash receipts remain historical.

**Evidence-state difference from November:** Calibration Context now reports selected source available, 21 observed channels and **Exact source admitted** for Definition/XDF, with 0 direct table relationships, 13 related-system relationships, 6 source-described relationships and 12 Definition/table occurrences. Exact direct channel bindings and a platform-specific rule contract remain unqualified. November recorded Definition/XDF unavailable. Candidate source hashes are unchanged; the cause of this evidence-availability difference was not investigated or attributed to A02. Neither the existing Calibration restoration warning nor the reproduced local evidence-loading issue is closed by this successful bounded read.

Synthetic BM3 results are distinct from authentic supported-file validation:

| Case | Current chart/measurement and metric selection | Current dependent conclusions |
|---|---|---|
| Original BM3 collision, stored boost 22 | Boost **10 psi**, target **12 psi**, pedal **95%**, WGDC **60%** reach Analysis through real dispatch. Chart boost and average metric both 10. | Incompatible stored verdict/trend/diagnostic findings absent; source-only qualified facts retained. |
| Conflicting boost 10/22, stored boost 22 | Actual boost absent from chart telemetry and metric unavailable; target **12 psi**, pedal **95%**, WGDC **60%** retained. Target-only chart availability is not a restored actual-boost value. | Disputed/dependent conclusions unavailable; incompatible stored conclusions do not reappear. |

Prior 20-channel checks continue to bind disputed channel values, dependent values and availability metadata through the actual page and graph paths. Stored records and provenance remain historical; A02 does not overwrite, reprocess or certify them. Generic provenance and matching numeric values do not establish compatibility. Unaffected MHD/shared behavior and ownership/evidence controls remain intact within the recorded coverage.

Authentic supported BM3 acceptance is still unavailable; no new Christos files were supplied. The original malformed BM3 duplicate-header files remain rejection evidence, not supported-file acceptance. The reproduced local evidence-loading issue and existing Calibration restoration warning remain open; the completed MHD checks do not establish their general resolution.

## Next bounded action

Review this exact A02 candidate for release approval, retaining the historical-result, authentic-BM3 and advisory limitations above. The requested preflight checks are complete; no further implementation is proposed by this receipt. Before any separately authorised integration, verify remote main and deployment state again. No other package, automatic upgrade, subscriber reprocessing, commit, push or deployment is authorised by this receipt. [Receipt validation](receipt-validation.json) and [artifact hashes](artifact-manifest.json) bind the completed record.
