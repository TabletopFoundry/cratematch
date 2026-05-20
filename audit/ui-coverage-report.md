# UI Coverage Audit Summary

Fresh fourth-pass UX audit of CrateMatch’s current App Router surface found a strong baseline with **28 covered features, 7 partial features, 0 missing features, and 3 hidden/system-only surfaces**. Prior passes clearly improved the product. What remains is narrower and mostly about **truthful state communication**: onboarding readiness, scheduled billing visibility, review-lane wording, raw plan labels, and the keep/return preview loop.

## Phase 1 — Audit Scope and Inputs

This pass reviewed the current subscriber-facing surface plus the state/orchestration code that feeds it.

### Core inputs reviewed
- `package.json`
- `docs/PRD.md`
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/onboarding/page.tsx`
- `src/app/plans/page.tsx`
- `src/app/box/page.tsx`
- `src/app/collection/page.tsx`
- `src/app/feedback/page.tsx`
- `src/app/community/page.tsx`
- `src/app/api/onboarding/route.ts`
- `src/app/api/checkout/route.ts`
- `src/app/api/subscription/route.ts`
- `src/app/api/box-decision/route.ts`
- `src/app/api/collection/route.ts`
- `src/app/api/feedback/route.ts`
- `src/lib/server-data.ts`
- `src/lib/onboarding.ts`
- `src/lib/box-presentation.ts`
- `src/lib/catalog/plans.ts`
- `src/lib/db/queries.ts`
- `src/lib/db/connection.ts`
- `src/components/onboarding-wizard.tsx`
- `src/components/plan-selector.tsx`
- `src/components/subscription-status-card.tsx`
- `src/components/subscription-settings.tsx`
- `src/components/box-decision-panel.tsx`

### Validation baseline
- `npm run check-all` ✅

## Phase 2 — Coverage Snapshot by Domain

| Domain | Covered | Partial | Hidden | Concrete paths reviewed | Notes |
|---|---:|---:|---:|---|---|
| Marketing + shell | 8 | 0 | 0 | `src/app/page.tsx`, `src/app/layout.tsx`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx` | Landing, navigation, loading, and recovery flows are solid. |
| Onboarding | 6 | 2 | 0 | `src/app/onboarding/page.tsx`, `src/components/onboarding-wizard.tsx`, `src/lib/onboarding.ts`, `src/lib/db/queries.ts`, `src/app/api/onboarding/route.ts` | Core steps work well, but readiness messaging and persisted completion can drift. |
| Subscription + billing | 2 | 2 | 0 | `src/app/plans/page.tsx`, `src/components/plan-selector.tsx`, `src/components/subscription-status-card.tsx`, `src/components/subscription-settings.tsx`, `src/app/api/subscription/route.ts` | Plan switching works, but the primary status view under-communicates upcoming changes. |
| Monthly box + curation | 3 | 3 | 0 | `src/app/box/page.tsx`, `src/components/box-decision-panel.tsx`, `src/lib/server-data.ts`, `src/lib/box-presentation.ts`, `src/app/api/box-decision/route.ts` | Review-lane and decision flows work, but some copy and presentation still over-promise or hide the active state. |
| Collection intelligence | 4 | 0 | 0 | `src/app/collection/page.tsx`, `src/components/collection-manager.tsx`, `src/lib/collection-search.ts`, `src/lib/recommendations.ts` | Current collection/search experience is now coherent after prior passes. |
| Feedback + community | 5 | 0 | 0 | `src/app/feedback/page.tsx`, `src/components/feedback-form.tsx`, `src/app/community/page.tsx` | Feedback and community surfaces are internally consistent. |
| System-only surfaces | 0 | 0 | 3 | `src/app/api/health/route.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/lib/db/connection.ts` | Correctly hidden from the regular UX. |

## Phase 3 — Current UX Gaps

### 1. Onboarding readiness can look complete when it is not `[CRITICAL]`
- **Problem:** The summary card in `src/components/onboarding-wizard.tsx` always says the taste profile “is ready for curation,” even when `canSubmit` is false. Separately, `saveOnboarding()` in `src/lib/db/queries.ts` uses `MAX(onboarding_complete, ?)` so a previously-complete user can save a regressed profile without re-locking downstream curation.
- **Why this matters:** The UI and persisted state can disagree about whether onboarding is actually complete.
- **Concrete paths:** `src/components/onboarding-wizard.tsx`, `src/lib/db/queries.ts`, `src/lib/onboarding.ts`

### 2. Scheduled billing changes are not visible enough in the primary status card `[MAJOR]`
- **Problem:** `src/components/subscription-settings.tsx` shows scheduled skip/pause/cancel actions, but `src/components/subscription-status-card.tsx` still reads like ordinary billing is continuing. `src/app/plans/page.tsx` splits these views, so the first status card under-reports the actual next-cycle state.
- **Why this matters:** Subscribers should not need to mentally merge two panels to understand whether the next cycle is pausing, cancelling, or skipping.
- **Concrete paths:** `src/app/plans/page.tsx`, `src/components/subscription-status-card.tsx`, `src/components/subscription-settings.tsx`, `src/app/api/subscription/route.ts`

### 3. Manual-review wording overstates an operational queue that does not exist `[MAJOR]`
- **Problem:** `src/app/box/page.tsx` and `src/app/page.tsx` describe a “merchandiser review” / “queue,” but `src/lib/server-data.ts` only exposes `recommendations.slice(0, 3)` as a derived shortlist. There is no persisted review worklist in `src/lib/db/connection.ts`.
- **Why this matters:** The current copy implies a real human workflow state that the product has not actually modeled.
- **Concrete paths:** `src/lib/server-data.ts`, `src/app/page.tsx`, `src/app/box/page.tsx`, `src/lib/db/connection.ts`

### 4. Raw plan IDs still leak into subscriber copy `[MINOR]`
- **Problem:** The plans page and monthly box still show internal values like `collector` / `explorer` instead of branded plan names sourced from `src/lib/catalog/plans.ts`.
- **Why this matters:** It makes polished subscriber-facing copy feel like internal state.
- **Concrete paths:** `src/app/plans/page.tsx`, `src/app/box/page.tsx`, `src/lib/catalog/plans.ts`

### 5. The keep/return flow still feels like a side-note instead of an active preview state `[MAJOR]`
- **Problem:** `src/components/box-decision-panel.tsx` persists a real decision through `src/app/api/box-decision/route.ts`, but the panel still calls the workflow “mock,” and `src/app/box/page.tsx` keeps the main reveal focused on the original pick even after a return preview is selected.
- **Why this matters:** The subscriber can save a decision without seeing the monthly reveal clearly react to it.
- **Concrete paths:** `src/components/box-decision-panel.tsx`, `src/app/box/page.tsx`, `src/app/api/box-decision/route.ts`, `src/lib/server-data.ts`

## Phase 4 — Remediation Plan

| Remediation | Effort | What to change | Concrete paths |
|---|---|---|---|
| 1. Make onboarding readiness truthful everywhere | S | Align the summary copy and persisted `onboarding_complete` with the same current readiness rule. | `src/components/onboarding-wizard.tsx`, `src/lib/db/queries.ts`, `src/lib/onboarding.ts` |
| 2. Surface scheduled actions in the primary billing summary | S | Show scheduled skip/pause/cancel state directly in the main subscription status card, not only in the settings panel. | `src/app/plans/page.tsx`, `src/components/subscription-status-card.tsx`, `src/components/subscription-settings.tsx` |
| 3. Reword the review lane to a truthful preview state | XS | Rename the review-lane copy from an implied human queue to a manual-review preview / review-needed state unless a real queue is persisted. | `src/app/page.tsx`, `src/app/box/page.tsx`, `src/lib/server-data.ts` |
| 4. Replace internal plan IDs with product names | XS | Map all subscriber-facing plan references through `PLAN_DETAILS[planId].name`. | `src/app/plans/page.tsx`, `src/app/box/page.tsx`, `src/lib/catalog/plans.ts` |
| 5. Make the return preview visibly affect the main reveal | M | Show an active swap-preview state in the monthly box hero and replace “mock workflow” copy with truthful demo-persistence language. | `src/app/box/page.tsx`, `src/components/box-decision-panel.tsx`, `src/app/api/box-decision/route.ts` |

## Phase 5 — Stack Rank and Implementation Status

### Stack rank

| Priority | Remediation | Severity | Effort |
|---|---|---|---|
| 1 | Make onboarding readiness truthful everywhere | CRITICAL | S |
| 2 | Surface scheduled actions in the primary billing summary | MAJOR | S |
| 3 | Reword the review lane to a truthful preview state | MAJOR | XS |
| 4 | Make the return preview visibly affect the main reveal | MAJOR | M |
| 5 | Replace internal plan IDs with product names | MINOR | XS |

### Implementation Status

| Remediation | Status | Notes |
|---|---|---|
| 1. Onboarding readiness truthfulness | Implemented | `src/components/onboarding-wizard.tsx` and `src/lib/db/queries.ts` now keep summary messaging, save-progress feedback, and persisted completion state aligned with current readiness. |
| 2. Scheduled billing visibility | Implemented | `src/app/plans/page.tsx` now passes scheduled action data into `src/components/subscription-status-card.tsx`, which surfaces the upcoming skip/pause/cancel state in the primary billing summary. |
| 3. Review-lane wording | Implemented | `src/app/page.tsx` and `src/app/box/page.tsx` now describe the state as a review-needed preview instead of implying a persisted merchandiser queue. |
| 4. Plan display names | Implemented | `src/app/plans/page.tsx` and `src/app/box/page.tsx` now map subscriber-facing plan references through `PLAN_DETAILS[planId].name` instead of leaking raw IDs. |
| 5. Return preview state | Implemented | `src/app/box/page.tsx` now spotlights the active swap preview in the main reveal, while `src/components/box-decision-panel.tsx` uses truthful demo-persistence copy and human-readable saved-state labels. |
