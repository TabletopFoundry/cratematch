# UI Coverage Audit Summary

CrateMatch's main App Router UI is broad but uneven: **25 features are covered, 8 are partial, 1 is missing, and 3 are hidden/system-only**. The strongest areas are landing/marketing, box explainability, collection insights, and feedback capture. The highest-risk gaps are in **subscription management** (status visibility and skip/pause/cancel controls), followed by **onboarding step-level feedback**, **collection search consistency**, and **return/swap consequence clarity**.

**Audit inputs**
- File inventory: `find . -type f` run first with generated directories excluded.
- Runtime/package entry point: `package.json`
- App Router/UI entry points: `src/app/**/*`, `src/components/**/*`
- Routers/API surfaces: `src/app/api/**/*`, `src/app/robots.ts`, `src/app/sitemap.ts`
- Feature flags / env-driven behavior: `CRATEMATCH_ENABLE_DEMO_SEED`, `NEXT_PUBLIC_BASE_URL`, `NODE_ENV`
- Supporting orchestration/data: `src/lib/server-data.ts`, `src/lib/db/**/*`, `src/lib/catalog/**/*`

## Phase 1 — Feature Inventory

### Marketing, navigation, and shell
1. Landing hero CTA — Sends new visitors into onboarding or plan comparison from `/`.
2. Featured match teaser — Shows a sample monthly recommendation with reasons on the landing page.
3. How-it-works explainer — Breaks the flow into onboarding, matching, and unboxing steps.
4. Pricing preview cards — Markets the three subscription tiers from the landing page.
5. Testimonials — Shows subscriber quotes as social proof on `/`.
6. FAQ accordion — Collapsible FAQ entries on the landing page.
7. Global navigation — Desktop nav, mobile drawer, active-route highlighting, skip link, and footer reminder.
8. Route loading/error recovery — Skeleton states plus route-level, global, component, and not-found recovery UI.

### Onboarding and taste profiling
9. Profile snapshot intro — Shows the current demo profile summary before the wizard.
10. Quiz ratings — 15 anchor-game rating flow with keyboard-navigable radio groups.
11. Theme selection — Multi-select theme pills that shape emotional tone.
12. Mechanic selection — Multi-select mechanic pills that steer play-style preference.
13. Preference inputs — Name, plan, player-count, play-time, and complexity controls.
14. Save/resume progress — Persist onboarding state mid-flow and restore on reload.
15. Taste radar summary — Visual summary of the taste profile with readiness messaging.

### Subscription and billing
16. Plan comparison — Full `/plans` tier comparison and active-plan indicator.
17. Mock checkout — Local plan persistence via `/api/checkout` with inline success/error messaging.
18. Subscription status visibility — Current subscription state, next billing timing, and cycle/cutoff context.
19. Subscription self-serve controls — Skip, pause, resume, or cancel actions before the curation cutoff.

### Curation and monthly box preview
20. Monthly box reveal — Primary recommendation with fit-score framing and box metadata.
21. Why-this-game explanation — Personalized reasoning for the selected title.
22. Keep/return decision — Subscriber response control for the current month’s preview.
23. Backup alternatives — Ranked fallback candidates if the primary pick changes.
24. Past box history — Recent crate history cards with notes.
25. Review queue status — Exposes low-confidence recommendation count for operator review context.

### Collection intelligence
26. Collection search & add — Search catalog items and add owned games.
27. Owned collection editing — Review and remove tracked titles.
28. Gap analysis — Explain missing mechanics/themes in the current shelf.
29. Complementary picks — Suggest adjacent titles based on taste and collection.

### Feedback and community
30. Feedback star ratings — Rate past boxes from 1–5 stars.
31. Feedback tags/comments — Structured tags and free-text comments, including edits to existing feedback.
32. Community stats — Top-line social-proof metrics on `/community`.
33. Community unboxings — Feed of mock subscriber posts.
34. Featured reviews — Review cards with titles, quotes, and ratings.

### Hidden and system-only surfaces
35. Health check endpoint — `/api/health` JSON health response for monitoring.
36. SEO metadata endpoints — `robots.txt` and `sitemap.xml` generation.
37. Demo seeding toggle — Seeded-demo behavior controlled by server env flags.

## Phase 2 — UI Coverage Mapping

| # | Feature | Domain | UI Status | Notes |
|---|---|---|---|---|
| 1 | Landing hero CTA | Marketing | [COVERED] | `/` hero links in `src/app/page.tsx`. |
| 2 | Featured match teaser | Marketing | [COVERED] | Landing-page recommendation teaser in `src/app/page.tsx`, fed by `getLandingPageSnapshot()` in `src/lib/server-data.ts`. |
| 3 | How-it-works explainer | Marketing | [COVERED] | Structured explainer cards on `/` from `src/lib/catalog/content.ts`. |
| 4 | Pricing preview cards | Marketing | [COVERED] | Landing pricing grid in `src/app/page.tsx` with plan metadata from `src/lib/catalog/plans.ts`. |
| 5 | Testimonials | Marketing | [COVERED] | Quote cards on `/` from `src/lib/catalog/content.ts`. |
| 6 | FAQ accordion | Marketing | [COVERED] | `<details>` FAQ UI in `src/app/page.tsx`. |
| 7 | Global navigation | Shell | [COVERED] | Desktop + mobile nav in `src/components/site-header.tsx`; footer in `src/components/site-footer.tsx`; minor mobile edge-case issues remain. |
| 8 | Route loading/error recovery | Shell | [PARTIAL] | Loading, error, global-error, and not-found states exist in `src/app/*`, but loading skeletons do not yet adapt to reduced-motion preferences. |
| 9 | Profile snapshot intro | Onboarding | [COVERED] | Intro cards and summary line in `src/app/onboarding/page.tsx`. |
| 10 | Quiz ratings | Onboarding | [PARTIAL] | Rating controls exist in `src/components/onboarding-wizard.tsx`, but current-step completion is not surfaced or enforced inline. |
| 11 | Theme selection | Onboarding | [PARTIAL] | Theme pills exist in `src/components/onboarding-wizard.tsx`, but the “choose at least two” requirement is not enforced at the step boundary. |
| 12 | Mechanic selection | Onboarding | [PARTIAL] | Mechanic pills exist in `src/components/onboarding-wizard.tsx`, but the required minimum is only enforced at final submit. |
| 13 | Preference inputs | Onboarding | [COVERED] | Name/select/range controls live in `src/components/onboarding-wizard.tsx`. |
| 14 | Save/resume progress | Onboarding | [COVERED] | `Save progress` action persists via `/api/onboarding` and resume copy is shown in `src/components/onboarding-wizard.tsx`. |
| 15 | Taste radar summary | Onboarding | [COVERED] | Summary card + `TasteRadarChart` in `src/components/onboarding-wizard.tsx` and `src/components/taste-radar-chart.tsx`. |
| 16 | Plan comparison | Subscription | [COVERED] | `/plans` route and tier cards in `src/app/plans/page.tsx` and `src/components/plan-selector.tsx`. |
| 17 | Mock checkout | Subscription | [COVERED] | Inline checkout preview + `/api/checkout` persistence in `src/components/plan-selector.tsx` and `src/app/api/checkout/route.ts`. |
| 18 | Subscription status visibility | Subscription | [PARTIAL] | UI only shows the active plan and cutoff copy; there is no dedicated status card with next billing or scheduled-cycle context. |
| 19 | Subscription self-serve controls | Subscription | [MISSING] | No route, component, or API exists for skip/pause/resume/cancel despite tier copy promising those controls in `src/lib/catalog/plans.ts`. |
| 20 | Monthly box reveal | Curation | [COVERED] | Primary recommendation UI in `src/app/box/page.tsx`. |
| 21 | Why-this-game explanation | Curation | [COVERED] | Personalized reasons list in `src/app/box/page.tsx`, sourced from `src/lib/recommendations.ts`. |
| 22 | Keep/return decision | Curation | [PARTIAL] | Decision control exists in `src/components/box-decision-panel.tsx`, but the return path does not preview the replacement candidate. |
| 23 | Backup alternatives | Curation | [COVERED] | Alternative cards on `/box` in `src/app/box/page.tsx`. |
| 24 | Past box history | Curation | [COVERED] | History cards on `/box` in `src/app/box/page.tsx`. |
| 25 | Review queue status | Curation | [COVERED] | Review-queue callout on `/box` from `getBoxSnapshot()` in `src/lib/server-data.ts`. |
| 26 | Collection search & add | Collection | [PARTIAL] | Search/add UI exists in `src/components/collection-manager.tsx`, but human-readable mechanic queries do not match hyphenated catalog values. |
| 27 | Owned collection editing | Collection | [COVERED] | Current collection cards + remove buttons in `src/components/collection-manager.tsx`. |
| 28 | Gap analysis | Collection | [COVERED] | Insight cards in `src/components/collection-manager.tsx`, generated by `buildCollectionInsights()` in `src/lib/recommendations.ts`. |
| 29 | Complementary picks | Collection | [COVERED] | Recommendation rail in `src/components/collection-manager.tsx`. |
| 30 | Feedback star ratings | Feedback | [COVERED] | Per-box star controls in `src/components/feedback-form.tsx`. |
| 31 | Feedback tags/comments | Feedback | [COVERED] | Tag toggles, comments, and update flow in `src/components/feedback-form.tsx`. |
| 32 | Community stats | Community | [COVERED] | Stats cards on `/community` in `src/app/community/page.tsx`. |
| 33 | Community unboxings | Community | [COVERED] | Post feed in `src/app/community/page.tsx`. |
| 34 | Featured reviews | Community | [COVERED] | Review cards in `src/app/community/page.tsx`. |
| 35 | Health check endpoint | System | [HIDDEN] | API-only surface in `src/app/api/health/route.ts`. |
| 36 | SEO metadata endpoints | System | [HIDDEN] | `src/app/robots.ts` and `src/app/sitemap.ts`; no in-app UI. |
| 37 | Demo seeding toggle | System | [HIDDEN] | Env-gated behavior in `src/lib/db/connection.ts`; not directly user-facing. |

## Phase 3 — UX Quality Assessment

**#7 — Global navigation** `[MINOR]`
- **Criterion violated:** Accessibility / Edge cases
- **Specific problem:** `SiteHeader` traps focus inside the mobile drawer, but it does not lock background scrolling and it only closes the drawer via in-drawer click handlers. On long pages, users can still scroll underlying content or navigate away and leave the drawer state out of sync.
- **Location in codebase:** `src/components/site-header.tsx`

**#8 — Route loading/error recovery** `[MINOR]`
- **Criterion violated:** Accessibility
- **Specific problem:** The route-level skeletons pulse continuously regardless of motion preferences. Users who opt into reduced motion still get animated placeholders during loading transitions.
- **Location in codebase:** `src/app/loading.tsx`, `src/app/onboarding/loading.tsx`, `src/app/box/loading.tsx`, `src/app/collection/loading.tsx`

**#10 — Quiz ratings** `[MAJOR]`
- **Criterion violated:** Feedback / Discoverability / Edge cases
- **Specific problem:** The wizard lets users continue past a quiz page without making an explicit choice for each visible title. The only hard blocker appears at final submit, so unanswered cards are easy to miss and the user gets delayed feedback.
- **Location in codebase:** `src/components/onboarding-wizard.tsx`

**#11 — Theme selection** `[MAJOR]`
- **Criterion violated:** Feedback / Consistency
- **Specific problem:** The theme step copy says “Choose at least two,” but the primary Continue action remains enabled with zero selections and there is no live selection counter or inline gate.
- **Location in codebase:** `src/components/onboarding-wizard.tsx`

**#12 — Mechanic selection** `[MAJOR]`
- **Criterion violated:** Feedback / Consistency
- **Specific problem:** The mechanics step repeats the same mismatch as themes: a required minimum exists in copy and submit logic, but the step itself does not enforce or confirm completion before moving forward.
- **Location in codebase:** `src/components/onboarding-wizard.tsx`

**#18 — Subscription status visibility** `[MAJOR]`
- **Criterion violated:** Discoverability / Feedback
- **Specific problem:** `/plans` shows only the active tier and generic cutoff language. There is no visible next billing date, current cycle state, or scheduled-action summary, so the page does not communicate what state the subscriber is managing.
- **Location in codebase:** `src/app/plans/page.tsx`, `src/components/plan-selector.tsx`

**#19 — Subscription self-serve controls** `[CRITICAL]`
- **Criterion violated:** Discoverability / Edge cases
- **Specific problem:** Tier marketing promises pause/skip controls before the cutoff, but the UI exposes only plan selection and mock checkout. There is no actual surface for skip, pause, resume, or cancel actions.
- **Location in codebase:** `src/lib/catalog/plans.ts`, `src/app/plans/page.tsx`, `src/components/plan-selector.tsx`

**#22 — Keep/return decision** `[MAJOR]`
- **Criterion violated:** Feedback / Edge cases
- **Specific problem:** Choosing “Return / swap preview” changes the status copy, but it never previews which backup game would replace the current match. The most important consequence of the action is opaque even though backup candidates are already available.
- **Location in codebase:** `src/components/box-decision-panel.tsx`, `src/app/box/page.tsx`

**#26 — Collection search & add** `[MAJOR]`
- **Criterion violated:** Consistency / Discoverability
- **Specific problem:** The search field promises title, theme, or mechanic matching, but filtering only checks raw lowercased strings. Human-readable mechanic queries with spaces (for example `worker placement`) fail against hyphenated catalog values (`worker-placement`).
- **Location in codebase:** `src/components/collection-manager.tsx`

## Phase 4 — Remediation Plan

**Remediation #1** `[S]`
- **Feature:** #18 — Subscription status visibility
- **What to fix:** Add a dedicated status card that exposes current plan, billing state, next billing date, next cycle month, and cutoff messaging instead of burying status inside mock-checkout copy.
- **Where:** `/plans` via `src/app/plans/page.tsx`, `src/lib/server-data.ts`
- **Recommended pattern:** Subscription summary panel with a small stat grid and a single source-of-truth status object from the server snapshot.

**Remediation #2** `[S]`
- **Feature:** #19 — Subscription self-serve controls
- **What to fix:** Add mock self-serve controls for skip, pause, resume, and cancel, plus success/error feedback and scheduled-effect messaging.
- **Where:** `/plans` via a new client component and route/API support in `src/components/`, `src/app/api/`, and `src/lib/db/`
- **Recommended pattern:** Inline account-management action group with explicit “applies to next cycle” messaging backed by a simple persisted scheduled-action model.

**Remediation #3** `[S]`
- **Feature:** #10, #11, #12 — Quiz/theme/mechanic onboarding steps
- **What to fix:** Gate the Continue action with step-level validation, highlight unanswered quiz cards, and show live requirement text/counters for theme and mechanic minimums.
- **Where:** `src/components/onboarding-wizard.tsx`
- **Recommended pattern:** Step-scoped validation banner + disabled primary action until the visible step is complete, while keeping `Save progress` available.

**Remediation #4** `[S]`
- **Feature:** #26 — Collection search & add
- **What to fix:** Normalize search tokens so mechanic labels match with spaces or hyphens, and surface result-state copy that explains what the current search is returning.
- **Where:** `src/components/collection-manager.tsx`
- **Recommended pattern:** Shared normalization helper + lightweight results summary above the add-results list.

**Remediation #5** `[S]`
- **Feature:** #22 — Keep/return decision
- **What to fix:** When the subscriber previews a return, show the primary backup candidate and why it would be next in line.
- **Where:** `src/app/box/page.tsx`, `src/components/box-decision-panel.tsx`
- **Recommended pattern:** Consequence preview callout tied to the first backup alternative, updated inline with the selected decision state.

**Remediation #6** `[XS]`
- **Feature:** #7 — Global navigation
- **What to fix:** Lock background scrolling while the mobile drawer is open and automatically close/reset the drawer after route changes.
- **Where:** `src/components/site-header.tsx`
- **Recommended pattern:** `useEffect`-driven body-scroll lock plus pathname-synced drawer reset.

**Remediation #7** `[XS]`
- **Feature:** #8 — Route loading/error recovery
- **What to fix:** Respect `prefers-reduced-motion` for animated loading skeletons.
- **Where:** `src/app/loading.tsx`, `src/app/onboarding/loading.tsx`, `src/app/box/loading.tsx`, `src/app/collection/loading.tsx`
- **Recommended pattern:** Motion-safe animation classes with reduced-motion fallbacks.

## Phase 5 — Priority Stack Rank

### Quick Wins

| Priority | Remediation # | Feature | Severity | Effort |
|---|---:|---|---|---|
| 1 | 2 | Subscription self-serve controls | CRITICAL | S |
| 2 | 3 | Onboarding step-level validation and gating | MAJOR | S |
| 3 | 1 | Subscription status visibility | MAJOR | S |
| 4 | 5 | Keep/return consequence preview | MAJOR | S |
| 5 | 4 | Collection search normalization | MAJOR | S |

### Full Stack Rank

| Priority | Remediation # | Feature | Severity | Effort |
|---|---:|---|---|---|
| 1 | 2 | Subscription self-serve controls | CRITICAL | S |
| 2 | 3 | Onboarding step-level validation and gating | MAJOR | S |
| 3 | 1 | Subscription status visibility | MAJOR | S |
| 4 | 5 | Keep/return consequence preview | MAJOR | S |
| 5 | 4 | Collection search normalization | MAJOR | S |
| 6 | 6 | Mobile drawer state/scroll polish | MINOR | XS |
| 7 | 7 | Reduced-motion-safe loading skeletons | MINOR | XS |

## Deferred items after implementation

- None. The implementation plan above is scoped to be completed in this run.
