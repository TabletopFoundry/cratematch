# UI Coverage Audit Summary

Fresh third-pass audit of CrateMatch’s **current starting state** found that the last two UX passes closed the previously obvious onboarding persistence, empty-state, and validation gaps. The App Router surface is now broad and coherent: **26 features are covered, 9 are partial, 0 are missing, and 3 are hidden/system-only**.

What still needs attention is narrower but important:
- **Onboarding can unlock curation too early** because `saveOnboarding()` marks the profile complete after 12 non-`unplayed` answers even when theme/mechanic requirements are still incomplete.
- **Low-confidence monthly matches still auto-finalize in the UI** instead of falling into a merchandiser-review state.
- **Collection search hides already-owned exact matches and caps browse results at 8 without a way to expand the list.**
- **Machine month identifiers (`YYYY-MM`) still leak into subscriber-facing copy** across plans, box history, and feedback.

## Setup

Audit inputs collected before review:
- **File inventory:** `find . -type f`
- **Runtime/package entry:** `package.json`
- **App Router/UI surfaces:** `src/app/**/*`, `src/components/**/*`
- **API/router surfaces:** `src/app/api/**/*`, `src/app/robots.ts`, `src/app/sitemap.ts`
- **Supporting orchestration/data:** `src/lib/server-data.ts`, `src/lib/recommendations.ts`, `src/lib/db/**/*`, `src/lib/catalog/**/*`
- **Feature flags / env-driven behavior:** `.env.example`, `src/lib/db/connection.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`

Concrete setup files used in this pass:
- `package.json`
- `.env.example`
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
- `src/app/api/collection/route.ts`
- `src/app/api/feedback/route.ts`
- `src/app/api/box-decision/route.ts`
- `src/app/api/health/route.ts`
- `src/lib/server-data.ts`
- `src/lib/db/queries.ts`
- `src/lib/onboarding.ts`
- `src/lib/collection-search.ts`
- `src/lib/recommendations.ts`

## Phase 1 — Feature Inventory by Domain

### Marketing, navigation, and shell
1. Landing hero CTA
2. Featured monthly-match teaser
3. How-it-works explainer
4. Pricing preview cards
5. Testimonials
6. FAQ accordion
7. Global navigation + mobile drawer
8. Route loading/error/not-found recovery

### Onboarding and taste profiling
9. Profile snapshot intro
10. Quiz anchor ordering + rating controls
11. Theme selection
12. Mechanic selection
13. Preference inputs
14. Save/resume progress
15. Taste radar summary
16. Summary readiness review

### Subscription and billing
17. Plan comparison
18. Mock checkout
19. Subscription status visibility
20. Subscription self-serve controls

### Curation and monthly box
21. Monthly box reveal
22. Why-this-game explanation
23. Keep/return decisioning
24. Backup alternatives
25. Past box history
26. Review queue status

### Collection intelligence
27. Collection search + add
28. Owned collection editing
29. Gap analysis
30. Complementary picks

### Feedback and community
31. Feedback ratings
32. Feedback tags + comments
33. Community stats
34. Community unboxings
35. Featured reviews

### Hidden/system-only surfaces
36. Health-check endpoint
37. SEO metadata endpoints
38. Demo seed / env toggles

## Phase 2 — Coverage Table

| # | Feature | Domain | UI Status | Notes |
|---|---|---|---|---|
| 1 | Landing hero CTA | Marketing | [COVERED] | Primary CTAs are implemented in `src/app/page.tsx`. |
| 2 | Featured monthly-match teaser | Marketing | [PARTIAL] | `src/app/page.tsx` renders a finalized “This month’s match” teaser from `getLandingPageSnapshot()` in `src/lib/server-data.ts`, even though low-confidence matches are still supposed to route to review. |
| 3 | How-it-works explainer | Marketing | [COVERED] | Landing explainer cards render from `HOW_IT_WORKS` in `src/lib/catalog/content.ts`. |
| 4 | Pricing preview cards | Marketing | [COVERED] | Landing pricing cards render from `PLAN_DETAILS` in `src/lib/catalog/plans.ts`. |
| 5 | Testimonials | Marketing | [COVERED] | Testimonial cards render in `src/app/page.tsx` from `src/lib/catalog/content.ts`. |
| 6 | FAQ accordion | Marketing | [COVERED] | Collapsible FAQ UI is implemented with `<details>` in `src/app/page.tsx`. |
| 7 | Global navigation + mobile drawer | Shell | [COVERED] | Desktop/mobile nav, active-route styling, focus trap, and Escape handling live in `src/components/site-header.tsx`; footer reminder lives in `src/components/site-footer.tsx`. |
| 8 | Route loading/error/not-found recovery | Shell | [COVERED] | `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx`, and `src/components/component-error-boundary.tsx` provide route and section recovery states. |
| 9 | Profile snapshot intro | Onboarding | [COVERED] | `src/app/onboarding/page.tsx` renders the current profile summary via `getProfileSummaryLine()` from `src/lib/server-data.ts`. |
| 10 | Quiz anchor ordering + rating controls | Onboarding | [COVERED] | Quiz ordering is sourced from `QUIZ_GAME_SLUGS` via `orderGamesBySlugSequence()` in `src/lib/onboarding.ts`, and keyboardable rating controls live in `src/components/onboarding-wizard.tsx`. |
| 11 | Theme selection | Onboarding | [COVERED] | Theme pills and validation messaging live in `src/components/onboarding-wizard.tsx`. |
| 12 | Mechanic selection | Onboarding | [COVERED] | Mechanic pills and validation messaging live in `src/components/onboarding-wizard.tsx`. |
| 13 | Preference inputs | Onboarding | [COVERED] | Name, plan, player-count, play-time, and complexity controls live in `src/components/onboarding-wizard.tsx`. |
| 14 | Save/resume progress | Onboarding | [PARTIAL] | Save/resume persistence works through `src/components/onboarding-wizard.tsx` and `/api/onboarding`, but `saveOnboarding()` in `src/lib/db/queries.ts` still marks the profile complete from answer count alone, so curation unlocks before theme/mechanic steps are actually satisfied. |
| 15 | Taste radar summary | Onboarding | [COVERED] | The live radar preview is rendered by `src/components/taste-radar-chart.tsx` from `buildTasteRadar()` in `src/lib/recommendations.ts`. |
| 16 | Summary readiness review | Onboarding | [COVERED] | Final summary and submit gating are implemented in `src/components/onboarding-wizard.tsx`. |
| 17 | Plan comparison | Subscription | [COVERED] | `/plans` and `src/components/plan-selector.tsx` provide plan comparison and selection. |
| 18 | Mock checkout | Subscription | [COVERED] | Plan persistence runs through `src/components/plan-selector.tsx` and `src/app/api/checkout/route.ts`. |
| 19 | Subscription status visibility | Subscription | [PARTIAL] | `src/components/subscription-status-card.tsx` and `src/components/subscription-settings.tsx` expose state correctly, but they still surface raw `YYYY-MM` cycle IDs in customer-facing copy instead of readable month labels. |
| 20 | Subscription self-serve controls | Subscription | [COVERED] | Skip/pause/cancel/resume flows are implemented in `src/components/subscription-settings.tsx` and `src/app/api/subscription/route.ts`. |
| 21 | Monthly box reveal | Curation | [PARTIAL] | `src/app/box/page.tsx` always reveals the top recommendation returned by `getBoxSnapshot()` in `src/lib/server-data.ts`, even when the fit score is below the 0.60 auto-finalization threshold documented in `docs/PRD.md`. |
| 22 | Why-this-game explanation | Curation | [COVERED] | Personalized reasons and mechanic chips are rendered in `src/app/box/page.tsx` from `src/lib/recommendations.ts`. |
| 23 | Keep/return decisioning | Curation | [COVERED] | Decision controls live in `src/components/box-decision-panel.tsx` and `src/app/api/box-decision/route.ts`. |
| 24 | Backup alternatives | Curation | [COVERED] | Explicit fallback cards and empty states are implemented in `src/app/box/page.tsx`. |
| 25 | Past box history | Curation | [PARTIAL] | History cards in `src/app/box/page.tsx` work, but they still expose raw `boxMonth` identifiers instead of subscriber-friendly month labels. |
| 26 | Review queue status | Curation | [PARTIAL] | `src/app/box/page.tsx` exposes low-confidence queue counts, but the current state still claims the preview auto-finalized instead of holding low-confidence picks for merchandiser review. |
| 27 | Collection search + add | Collection | [PARTIAL] | `src/components/collection-manager.tsx` and `src/lib/collection-search.ts` correctly search normalized titles/themes/mechanics, but they drop already-owned exact matches from the explanation layer and cap browse results at 8 without any expand control. |
| 28 | Owned collection editing | Collection | [COVERED] | Owned-game cards and remove actions live in `src/components/collection-manager.tsx`. |
| 29 | Gap analysis | Collection | [COVERED] | `buildCollectionInsights()` in `src/lib/recommendations.ts` powers the insight cards in `src/components/collection-manager.tsx`. |
| 30 | Complementary picks | Collection | [COVERED] | Recommendation rail is rendered in `src/components/collection-manager.tsx`. |
| 31 | Feedback ratings | Feedback | [PARTIAL] | Rating controls are solid in `src/components/feedback-form.tsx`, but the surrounding crate labels still expose raw `YYYY-MM` identifiers. |
| 32 | Feedback tags + comments | Feedback | [PARTIAL] | Tag toggles, textarea, and update flow work in `src/components/feedback-form.tsx` and `src/app/api/feedback/route.ts`, but the month labeling remains machine-oriented. |
| 33 | Community stats | Community | [COVERED] | Stats cards render in `src/app/community/page.tsx`. |
| 34 | Community unboxings | Community | [COVERED] | Feed cards render in `src/app/community/page.tsx`. |
| 35 | Featured reviews | Community | [COVERED] | Review cards render in `src/app/community/page.tsx`. |
| 36 | Health-check endpoint | System | [HIDDEN] | API-only monitoring surface in `src/app/api/health/route.ts`. |
| 37 | SEO metadata endpoints | System | [HIDDEN] | `src/app/robots.ts` and `src/app/sitemap.ts` intentionally render metadata rather than in-app UI. |
| 38 | Demo seed / env toggles | System | [HIDDEN] | Env-driven seeding and DB bootstrapping live in `.env.example` and `src/lib/db/connection.ts`. |

## Phase 3 — UX Quality and Severity

### #14 — Save/resume progress unlocks curation too early `[CRITICAL]`
- **Criterion violated:** Data integrity / flow gating
- **Specific problem:** `src/components/onboarding-wizard.tsx` only enables “Finish onboarding” after ratings + theme + mechanic requirements are met, but `saveOnboarding()` in `src/lib/db/queries.ts` marks `onboarding_complete` true as soon as there are 12 non-`unplayed` answers. That means a user can save partway through onboarding, skip the preference-shaping steps, and still unlock `/box` and the landing teaser.
- **Concrete paths:** `src/components/onboarding-wizard.tsx`, `src/lib/db/queries.ts`, `src/lib/onboarding.ts`

### #21 / #26 — Low-confidence matches still auto-finalize `[MAJOR]`
- **Criterion violated:** Trust / escalation / expectation management
- **Specific problem:** `getBoxSnapshot()` in `src/lib/server-data.ts` always promotes `recommendations[0]` into the reveal UI, and `src/app/box/page.tsx` tells the subscriber the preview auto-finalized. That contradicts the review-lane promise in `docs/PRD.md` for matches below the 0.60 threshold.
- **Concrete paths:** `src/lib/server-data.ts`, `src/app/box/page.tsx`, `src/app/page.tsx`, `docs/PRD.md`

### #27 — Collection search hides key discovery context `[MAJOR]`
- **Criterion violated:** Search truthfulness / browseability
- **Specific problem:** `getCollectionSearchResults()` in `src/lib/collection-search.ts` excludes owned titles before any match accounting, so exact searches can degrade into “No matches found” even when the real answer is “You already own it.” The same helper also hard-caps the browse list at 8 items without a user-controlled way to expand the result set.
- **Concrete paths:** `src/lib/collection-search.ts`, `src/components/collection-manager.tsx`

### #19 / #25 / #31 / #32 — Machine month IDs leak into customer copy `[MINOR]`
- **Criterion violated:** Readability / polish / domain language
- **Specific problem:** Subscriber-facing screens still render raw storage values like `2026-05` instead of month names. The leak appears in plan-cycle messaging, box history, and feedback crate labels, which makes otherwise polished UI feel internal and unfinished.
- **Concrete paths:** `src/components/subscription-status-card.tsx`, `src/components/subscription-settings.tsx`, `src/app/box/page.tsx`, `src/components/feedback-form.tsx`

## Phase 4 — Remediations with Effort

### Remediation #1 `[S]`
- **Feature:** #14 — Save/resume progress
- **What to fix:** Use the same curation-readiness rule for persistence and UI gating so onboarding only unlocks downstream experiences after ratings, themes, and mechanics all meet the threshold.
- **Where:** `src/lib/onboarding.ts`, `src/components/onboarding-wizard.tsx`, `src/lib/db/queries.ts`
- **Recommended pattern:** Shared pure helper for counting explicit ratings + readiness.

### Remediation #2 `[M]`
- **Feature:** #21 / #26 — Monthly box reveal + review queue
- **What to fix:** Route sub-threshold recommendations into a dedicated merchandiser-review state instead of auto-finalizing the monthly reveal, and stop the landing page from over-promising a finalized match while review is pending.
- **Where:** `src/lib/server-data.ts`, `src/app/box/page.tsx`, `src/app/page.tsx`
- **Recommended pattern:** Shared confidence-threshold helper plus explicit UI states (`needs-onboarding`, `pending-review`, `ready`).

### Remediation #3 `[S]`
- **Feature:** #27 — Collection search + add
- **What to fix:** Distinguish already-owned matches from true zero-result searches, and let users expand capped result sets so discovery is not frozen at the first 8 titles.
- **Where:** `src/lib/collection-search.ts`, `src/components/collection-manager.tsx`
- **Recommended pattern:** Search helper that returns unowned matches, owned matches, visible slice, and remaining count.

### Remediation #4 `[XS]`
- **Feature:** #19 / #25 / #31 / #32 — Month labeling
- **What to fix:** Replace raw storage IDs with human-readable month labels everywhere subscriber-facing copy references cycle or shipment months.
- **Where:** `src/app/box/page.tsx`, `src/components/feedback-form.tsx`, `src/components/subscription-status-card.tsx`, `src/components/subscription-settings.tsx`
- **Recommended pattern:** Shared month-format helper that gracefully falls back to the raw value if parsing fails.

## Phase 5 — Stack Rank + Quick Wins

### Quick Wins

| Priority | Remediation # | Feature | Severity | Effort |
|---|---:|---|---|---|
| 1 | 4 | Humanize month labels across plans, box history, and feedback | MINOR | XS |
| 2 | 1 | Keep onboarding completion in sync with true curation readiness | CRITICAL | S |
| 3 | 3 | Make collection search truthful and expandable | MAJOR | S |
| 4 | 2 | Add explicit merchandiser-review state for low-confidence boxes | MAJOR | M |

### Full Stack Rank

| Priority | Remediation # | Feature | Severity | Effort |
|---|---:|---|---|---|
| 1 | 1 | Keep onboarding completion in sync with true curation readiness | CRITICAL | S |
| 2 | 2 | Add explicit merchandiser-review state for low-confidence boxes | MAJOR | M |
| 3 | 3 | Make collection search truthful and expandable | MAJOR | S |
| 4 | 4 | Humanize month labels across plans, box history, and feedback | MINOR | XS |

## Implementation Status

Implementation progress after remediation commits:
- **Remediation #1** — Implemented in `src/lib/onboarding.ts`, `src/components/onboarding-wizard.tsx`, and `src/lib/db/queries.ts` by sharing one readiness rule for both UI gating and persisted completion state.
- **Remediation #2** — Implemented in `src/lib/box-presentation.ts`, `src/lib/server-data.ts`, `src/app/page.tsx`, and `src/app/box/page.tsx` by holding sub-threshold matches in a merchandiser-review state instead of auto-finalizing them.
- **Remediation #3** — Implemented in `src/lib/collection-search.ts` and `src/components/collection-manager.tsx` by separating owned hits from addable matches and adding expandable result browsing.
- **Remediation #4** — Implemented in `src/lib/month-label.ts`, `src/app/box/page.tsx`, `src/components/feedback-form.tsx`, `src/components/subscription-status-card.tsx`, `src/components/subscription-settings.tsx`, and `src/app/api/subscription/route.ts` by replacing raw `YYYY-MM` storage values with human-readable month labels.
