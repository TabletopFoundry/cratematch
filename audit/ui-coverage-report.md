# UI Coverage Audit Summary

Fresh second-pass audit of CrateMatch’s **starting current state** found that the major subscription-management gaps from the prior run are now closed. The current App Router surface is broad and coherent: **29 features are covered, 6 are partial, 0 are missing, and 3 are hidden/system-only**.

The remaining actionable issues were smaller but still real: **onboarding save/resume silently converted unanswered quiz cards into `Haven’t played`**, the onboarding quiz ignored the curated `QUIZ_GAME_SLUGS` order, collection search feedback under-reported capped results and used non-specific mutation loading states, and the `/box` secondary panels collapsed into blank space when history or backup candidates were unavailable.

**Audit inputs**
- File inventory: `find . -type f` run first with `node_modules`, `.git`, `dist`, `build`, `coverage`, `__snapshots__`, `tmp`, and `log` excluded.
- Runtime/package entry point: `package.json`
- App Router/UI entry points: `src/app/**/*`, `src/components/**/*`
- Routers/API surfaces: `src/app/api/**/*`, `src/app/robots.ts`, `src/app/sitemap.ts`
- Supporting orchestration/data: `src/lib/server-data.ts`, `src/lib/db/**/*`, `src/lib/catalog/**/*`
- Feature flags / env-driven behavior: `.env.example`, `src/lib/db/connection.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`

## Phase 1 — Feature Inventory

### Marketing, navigation, and shell
1. Landing hero CTA — Routes new visitors into onboarding or plan comparison from `src/app/page.tsx`.
2. Featured match teaser — Shows a sample recommendation with reasons on the landing page.
3. How-it-works explainer — Breaks the flow into onboarding, matching, and unboxing.
4. Pricing preview cards — Markets the three subscription tiers from `/`.
5. Testimonials — Shows subscriber quotes as social proof.
6. FAQ accordion — Collapsible FAQ entries on the landing page.
7. Global navigation — Desktop nav, mobile drawer, active-route highlighting, and footer reminder.
8. Route loading/error recovery — Loading skeletons plus route-level, global, component, and not-found recovery UI.

### Onboarding and taste profiling
9. Profile snapshot intro — Shows the current demo profile summary before the wizard.
10. Quiz anchor ordering & ratings — 15 anchor-game rating flow with keyboard-navigable radio groups.
11. Theme selection — Multi-select theme pills that shape emotional tone.
12. Mechanic selection — Multi-select mechanic pills that steer play-style preference.
13. Preference inputs — Name, plan, player-count, play-time, and complexity controls.
14. Save/resume progress — Persists onboarding state mid-flow and restores it on reload.
15. Taste radar summary — Visual summary of the taste profile with readiness messaging.
16. Summary readiness review — End-of-wizard profile summary and submit gate.

### Subscription and billing
17. Plan comparison — Full `/plans` tier comparison and active-plan indicator.
18. Mock checkout — Local plan persistence via `/api/checkout` with inline success/error messaging.
19. Subscription status visibility — Current subscription state, next billing timing, and cycle/cutoff context.
20. Subscription self-serve controls — Skip, pause, resume, or cancel actions before the curation cutoff.

### Curation and monthly box preview
21. Monthly box reveal — Primary recommendation with fit-score framing and box metadata.
22. Why-this-game explanation — Personalized reasoning for the selected title.
23. Keep/return decision — Subscriber response control for the current month’s preview.
24. Backup alternatives — Ranked fallback candidates if the primary pick changes.
25. Past box history — Recent crate history cards with notes.
26. Review queue status — Exposes low-confidence recommendation count for operator review context.

### Collection intelligence
27. Collection search & add — Search catalog items and add owned games.
28. Owned collection editing — Review and remove tracked titles.
29. Gap analysis — Explain missing mechanics/themes in the current shelf.
30. Complementary picks — Suggest adjacent titles based on taste and collection.

### Feedback and community
31. Feedback star ratings — Rate past boxes from 1–5 stars.
32. Feedback tags/comments — Structured tags and free-text comments, including edits to existing feedback.
33. Community stats — Top-line social-proof metrics on `/community`.
34. Community unboxings — Feed of mock subscriber posts.
35. Featured reviews — Review cards with titles, quotes, and ratings.

### Hidden and system-only surfaces
36. Health check endpoint — `/api/health` JSON health response for monitoring.
37. SEO metadata endpoints — `robots.txt` and `sitemap.xml` generation.
38. Demo seeding/env toggles — Seeded demo behavior and base URL driven by env.

## Phase 2 — UI Coverage

| # | Feature | Domain | UI Status | Notes |
|---|---|---|---|---|
| 1 | Landing hero CTA | Marketing | [COVERED] | Primary CTAs live in `src/app/page.tsx`. |
| 2 | Featured match teaser | Marketing | [COVERED] | Landing teaser is fed by `getLandingPageSnapshot()` in `src/lib/server-data.ts` and rendered in `src/app/page.tsx`. |
| 3 | How-it-works explainer | Marketing | [COVERED] | Structured explainer cards use `HOW_IT_WORKS` from `src/lib/catalog/content.ts` in `src/app/page.tsx`. |
| 4 | Pricing preview cards | Marketing | [COVERED] | Landing pricing grid is rendered in `src/app/page.tsx` from `src/lib/catalog/plans.ts`. |
| 5 | Testimonials | Marketing | [COVERED] | Quote cards on `/` use `TESTIMONIALS` from `src/lib/catalog/content.ts`. |
| 6 | FAQ accordion | Marketing | [COVERED] | `<details>` FAQ UI is rendered in `src/app/page.tsx`. |
| 7 | Global navigation | Shell | [COVERED] | Desktop/mobile nav and drawer behavior live in `src/components/site-header.tsx`; footer is in `src/components/site-footer.tsx`. |
| 8 | Route loading/error recovery | Shell | [COVERED] | Motion-safe skeletons and recovery routes exist in `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx`, and `src/components/component-error-boundary.tsx`. |
| 9 | Profile snapshot intro | Onboarding | [COVERED] | Intro summary is rendered in `src/app/onboarding/page.tsx` via `getProfileSummaryLine()` in `src/lib/server-data.ts`. |
| 10 | Quiz anchor ordering & ratings | Onboarding | [PARTIAL] | Ratings UI is solid in `src/components/onboarding-wizard.tsx`, but `getOnboardingSnapshot()` in `src/lib/server-data.ts` pulls quiz games from the sorted catalog instead of honoring `QUIZ_GAME_SLUGS` in `src/lib/catalog/constants.ts`. |
| 11 | Theme selection | Onboarding | [COVERED] | Theme pills and per-step validation live in `src/components/onboarding-wizard.tsx`. |
| 12 | Mechanic selection | Onboarding | [COVERED] | Mechanic pills and per-step validation live in `src/components/onboarding-wizard.tsx`. |
| 13 | Preference inputs | Onboarding | [COVERED] | Name/select/range controls live in `src/components/onboarding-wizard.tsx`. |
| 14 | Save/resume progress | Onboarding | [PARTIAL] | `Save progress` posts to `/api/onboarding`, but `src/components/onboarding-wizard.tsx` serializes unanswered quiz cards as `unplayed`, so reloading falsely completes skipped cards. |
| 15 | Taste radar summary | Onboarding | [PARTIAL] | `TasteRadarChart` is rendered in `src/components/onboarding-wizard.tsx`, but the preview currently counts unanswered quiz cards as `unplayed` before the user explicitly chooses that state. |
| 16 | Summary readiness review | Onboarding | [COVERED] | Final summary and submit gating live in `src/components/onboarding-wizard.tsx`. |
| 17 | Plan comparison | Subscription | [COVERED] | `/plans` route and tier cards live in `src/app/plans/page.tsx` and `src/components/plan-selector.tsx`. |
| 18 | Mock checkout | Subscription | [COVERED] | Inline checkout preview + `/api/checkout` persistence live in `src/components/plan-selector.tsx` and `src/app/api/checkout/route.ts`. |
| 19 | Subscription status visibility | Subscription | [COVERED] | Current billing state, cycle timing, and cutoff context are surfaced in `src/components/subscription-status-card.tsx`. |
| 20 | Subscription self-serve controls | Subscription | [COVERED] | Skip/pause/cancel/resume flows are implemented in `src/components/subscription-settings.tsx` and `src/app/api/subscription/route.ts`. |
| 21 | Monthly box reveal | Curation | [COVERED] | Primary recommendation UI lives in `src/app/box/page.tsx`. |
| 22 | Why-this-game explanation | Curation | [COVERED] | Personalized reasons and mechanic chips render in `src/app/box/page.tsx`, sourced from `src/lib/recommendations.ts`. |
| 23 | Keep/return decision | Curation | [COVERED] | Decision UI and swap preview are implemented in `src/components/box-decision-panel.tsx` and `src/app/api/box-decision/route.ts`. |
| 24 | Backup alternatives | Curation | [PARTIAL] | Alternative cards render in `src/app/box/page.tsx`, but the panel has no explicit empty state when no fallback candidates remain. |
| 25 | Past box history | Curation | [PARTIAL] | History cards render in `src/app/box/page.tsx`, but first-cycle users see a blank container instead of onboarding-friendly copy. |
| 26 | Review queue status | Curation | [COVERED] | Review-lane messaging is surfaced in `src/app/box/page.tsx` from `getBoxSnapshot()` in `src/lib/server-data.ts`. |
| 27 | Collection search & add | Collection | [PARTIAL] | Search normalization is fixed, but `src/components/collection-manager.tsx` reports only the visible slice count and uses a shared pending state that makes every add button look like the active mutation. |
| 28 | Owned collection editing | Collection | [COVERED] | Current collection cards and remove actions live in `src/components/collection-manager.tsx`. |
| 29 | Gap analysis | Collection | [COVERED] | Insight cards are generated by `buildCollectionInsights()` in `src/lib/recommendations.ts` and rendered in `src/components/collection-manager.tsx`. |
| 30 | Complementary picks | Collection | [COVERED] | Recommendation rail is rendered in `src/components/collection-manager.tsx`. |
| 31 | Feedback star ratings | Feedback | [COVERED] | Per-box star controls live in `src/components/feedback-form.tsx`. |
| 32 | Feedback tags/comments | Feedback | [COVERED] | Tag toggles, comments, and update flow live in `src/components/feedback-form.tsx` and `src/app/api/feedback/route.ts`. |
| 33 | Community stats | Community | [COVERED] | Stats cards render in `src/app/community/page.tsx`. |
| 34 | Community unboxings | Community | [COVERED] | Post feed renders in `src/app/community/page.tsx`. |
| 35 | Featured reviews | Community | [COVERED] | Review cards render in `src/app/community/page.tsx`. |
| 36 | Health check endpoint | System | [HIDDEN] | API-only surface in `src/app/api/health/route.ts`. |
| 37 | SEO metadata endpoints | System | [HIDDEN] | `src/app/robots.ts` and `src/app/sitemap.ts`; no in-app UI by design. |
| 38 | Demo seeding/env toggles | System | [HIDDEN] | Env-driven behavior lives in `.env.example` and `src/lib/db/connection.ts`. |

## Phase 3 — UX Quality

**#10 — Quiz anchor ordering & ratings** `[MAJOR]`
- **Criterion violated:** Consistency / Information architecture
- **Specific problem:** The onboarding flow defines a curated anchor sequence in `QUIZ_GAME_SLUGS`, but `getOnboardingSnapshot()` rebuilds the quiz from the title-sorted catalog. Users still can rate every title, but the intended familiarity progression is lost before they ever interact with the wizard.
- **Location in codebase:** `src/lib/server-data.ts`, `src/lib/catalog/constants.ts`

**#14 — Save/resume progress** `[CRITICAL]`
- **Criterion violated:** Data integrity / Feedback / Edge cases
- **Specific problem:** Saving progress serializes every unanswered quiz card as `unplayed`. When the user reloads, skipped titles come back as if they explicitly chose `Haven’t played`, which makes the wizard appear more complete than it really is and silently changes preference data.
- **Location in codebase:** `src/components/onboarding-wizard.tsx`, `src/app/api/onboarding/route.ts`, `src/lib/db/queries.ts`

**#15 — Taste radar summary** `[MAJOR]`
- **Criterion violated:** Feedback / Trustworthiness
- **Specific problem:** The live radar preview is built from the same serialized answer set, so unanswered quiz cards inflate the discovery-oriented dimensions before the user has explicitly selected `Haven’t played`.
- **Location in codebase:** `src/components/onboarding-wizard.tsx`, `src/lib/recommendations.ts`

**#24 — Backup alternatives** `[MINOR]`
- **Criterion violated:** Empty-state handling / Discoverability
- **Specific problem:** The backup-alternatives card renders its shell even when no alternatives are available. First-party explanation disappears into empty whitespace instead of telling the subscriber why the list is empty.
- **Location in codebase:** `src/app/box/page.tsx`

**#25 — Past box history** `[MINOR]`
- **Criterion violated:** Empty-state handling / Orientation
- **Specific problem:** New or reset users with no shipment history see a titled history panel with no body content. The page does not explain that the timeline populates after the first delivered crate.
- **Location in codebase:** `src/app/box/page.tsx`

**#27 — Collection search & add** `[MAJOR]`
- **Criterion violated:** Feedback / Progress visibility
- **Specific problem:** The search summary reports only the capped visible slice instead of total matches, and the shared pending state causes every add button to look active even though only one title is being updated. Users lose confidence about how many results exist and which mutation is actually in flight.
- **Location in codebase:** `src/components/collection-manager.tsx`

## Phase 4 — Remediation Plan

**Remediation #1** `[S]`
- **Feature:** #14 — Save/resume progress
- **What to fix:** Persist only explicit quiz choices, not implicit fallbacks, so skipped cards remain unanswered until the user actively chooses a rating.
- **Where:** `src/components/onboarding-wizard.tsx`, `src/lib/onboarding.ts`, `/api/onboarding`
- **Recommended pattern:** Build a dedicated onboarding-answer payload helper that omits `undefined` entries but preserves explicit `unplayed` selections.

**Remediation #2** `[XS]`
- **Feature:** #10 / #15 — Quiz anchor ordering & taste radar summary
- **What to fix:** Rebuild onboarding quiz lists in `QUIZ_GAME_SLUGS` order and drive the live radar preview from explicit answers only.
- **Where:** `src/lib/server-data.ts`, `src/lib/onboarding.ts`, `src/components/onboarding-wizard.tsx`
- **Recommended pattern:** Shared pure helpers for ordered quiz assembly and persisted-answer derivation.

**Remediation #3** `[S]`
- **Feature:** #27 — Collection search & add
- **What to fix:** Surface truthful result counts when the list is capped and scope loading labels to the title currently being added or removed.
- **Where:** `src/components/collection-manager.tsx`, `src/lib/collection-search.ts`
- **Recommended pattern:** Shared search helper returning both total matches and visible results, plus targeted mutation state.

**Remediation #4** `[XS]`
- **Feature:** #24 — Backup alternatives
- **What to fix:** Add an explicit empty state when there are no backup candidates after collection, shipment, and budget filtering.
- **Where:** `src/app/box/page.tsx`
- **Recommended pattern:** Inline dashed-card fallback that explains why the section is empty.

**Remediation #5** `[XS]`
- **Feature:** #25 — Past box history
- **What to fix:** Add first-cycle copy that explains when the history timeline will begin to populate.
- **Where:** `src/app/box/page.tsx`
- **Recommended pattern:** Reuse the box-page empty-state treatment so history never collapses into blank space.

## Phase 5 — Priority Stack Rank

### Quick Wins

| Priority | Remediation # | Feature | Severity | Effort |
|---|---:|---|---|---|
| 1 | 1 | Save/resume should preserve only explicit quiz responses | CRITICAL | S |
| 2 | 3 | Collection search result/mutation feedback | MAJOR | S |
| 3 | 2 | Curated quiz order + trustworthy live radar preview | MAJOR | XS |
| 4 | 4 | Backup alternatives empty state | MINOR | XS |
| 5 | 5 | Past box history empty state | MINOR | XS |

### Full Stack Rank

| Priority | Remediation # | Feature | Severity | Effort |
|---|---:|---|---|---|
| 1 | 1 | Save/resume should preserve only explicit quiz responses | CRITICAL | S |
| 2 | 3 | Collection search result/mutation feedback | MAJOR | S |
| 3 | 2 | Curated quiz order + trustworthy live radar preview | MAJOR | XS |
| 4 | 4 | Backup alternatives empty state | MINOR | XS |
| 5 | 5 | Past box history empty state | MINOR | XS |

## Implementation Status

All five remediations above are now **implemented** in this pass.

- **Remediation #1** — Completed in `src/lib/onboarding.ts` and `src/components/onboarding-wizard.tsx` by persisting only explicit quiz answers, so save/resume no longer auto-fills skipped cards as `unplayed`.
- **Remediation #2** — Completed in `src/lib/onboarding.ts` and `src/lib/server-data.ts` by restoring `QUIZ_GAME_SLUGS` ordering and driving the live radar preview from explicit answers only.
- **Remediation #3** — Completed in `src/lib/collection-search.ts`, `src/components/collection-manager.tsx`, and `src/app/collection/page.tsx` by exposing true capped-result summaries and title-specific add/remove loading states.
- **Remediation #4** — Completed in `src/app/box/page.tsx` with an explicit backup-alternatives empty state.
- **Remediation #5** — Completed in `src/app/box/page.tsx` with a first-cycle past-history empty state.

### Validation
- `npm run lint`
- `npm run type-check`
- `node --test src/lib/onboarding.test.ts src/lib/collection-search.test.ts`
- `npm run build`

### Post-remediation recheck
No further actionable UX issues remained after the implementation recheck of the current codebase. The previously partial areas covered in this pass now have concrete, user-facing fixes in place.
