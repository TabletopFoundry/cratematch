import type { Metadata } from "next";
import Link from "next/link";

import { BoxDecisionPanel } from "@/components/box-decision-panel";
import { ComponentErrorBoundary } from "@/components/component-error-boundary";
import { GameCover } from "@/components/game-cover";
import { PLAN_DETAILS } from "@/lib/catalog";
import { formatMonthLabel } from "@/lib/month-label";
import { getBoxSnapshot } from "@/lib/server-data";

export const metadata: Metadata = {
  title: "Monthly Box",
  description: "See this month's personalized board game match with transparent explanations, confidence scores, and backup alternatives.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default function BoxPage() {
  const {
    boxStatus,
    currentMatch,
    alternatives,
    reviewCandidates,
    pastBoxes,
    decision,
    monthLabel,
    reviewQueueSize,
    reviewThreshold,
    profile,
  } = getBoxSnapshot();

  const displayMonthLabel = formatMonthLabel(monthLabel);
  const currentPlanName = PLAN_DETAILS[profile.planId].name;
  const swapPreviewMatch = decision === "return" ? (alternatives[0] ?? null) : null;
  const primarySwapCandidate = swapPreviewMatch ?? alternatives[0] ?? null;
  const activeMatch = swapPreviewMatch ?? currentMatch;
  const backupAlternatives = swapPreviewMatch ? alternatives.slice(1) : alternatives;

  if (boxStatus === "needs-onboarding") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-dashed border-orange-200 bg-orange-50/70 px-6 py-12 text-center text-stone-600">
          <p>We need a completed taste profile before revealing this month&apos;s match.</p>
          <Link
            href="/onboarding"
            className="mt-4 inline-block rounded-full bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600"
          >
            Start onboarding →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8">
      <section className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        {boxStatus === "pending-review" ? (
          <>
            <div className="space-y-5">
              <div className="inline-flex rounded-full border border-amber-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-amber-600">
                {displayMonthLabel} review needed
              </div>
              <div>
                <h1 className="text-4xl font-semibold tracking-tight text-stone-950">This month’s crate is paused for manual review</h1>
                <p className="mt-4 text-lg leading-8 text-stone-600">
                  No candidate cleared the {Math.round(reviewThreshold * 100)}% auto-finalize threshold for your {currentPlanName} tier and {profile.idealPlayerCount}-player table, so the reveal stays in a review-needed preview state until a curator confirms the strongest fit.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.5rem] border border-orange-100 bg-white px-5 py-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Review threshold</div>
                  <div className="mt-2 text-xl font-semibold text-stone-950">{Math.round(reviewThreshold * 100)}%</div>
                </div>
                <div className="rounded-[1.5rem] border border-orange-100 bg-white px-5 py-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Below-threshold options</div>
                  <div className="mt-2 text-xl font-semibold text-stone-950">{reviewQueueSize}</div>
                </div>
                <div className="rounded-[1.5rem] border border-orange-100 bg-white px-5 py-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Current plan</div>
                  <div className="mt-2 text-xl font-semibold text-stone-950">{currentPlanName}</div>
                </div>
              </div>
              <div className="rounded-[2rem] border border-dashed border-amber-200 bg-amber-50/70 px-6 py-6 text-sm leading-7 text-stone-700">
                We are holding the reveal rather than showing a shaky auto-pick. This shortlist is a manual-review preview, so the page only switches back to the regular keep / return workflow after a candidate is manually cleared.
              </div>
            </div>

            <div className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-[0_28px_70px_-44px_rgba(154,52,18,0.4)]">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">Review-needed shortlist</p>
              <h2 className="mt-2 text-2xl font-semibold text-stone-950">Top candidates still below the release bar</h2>
              <div className="mt-5 space-y-4">
                {reviewCandidates.length ? (
                  reviewCandidates.map((candidate, index) => (
                    <div key={candidate.game.slug} className="rounded-[1.5rem] border border-orange-100 bg-orange-50/50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-500">Candidate {index + 1}</div>
                          <div className="mt-1 text-lg font-semibold text-stone-950">{candidate.game.title}</div>
                        </div>
                        <div className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-700">
                          {Math.round(candidate.confidence * 100)}% fit
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-stone-600">{candidate.reasons[0] ?? "This candidate still needs a manual check against your current taste profile before the reveal can go live."}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.5rem] border border-dashed border-orange-200 bg-orange-50/60 px-4 py-10 text-center text-sm text-stone-600">
                    No shortlist is visible yet. Once more compatible candidates are scored, this review-needed state will surface them here.
                  </div>
                )}
              </div>
            </div>
          </>
        ) : currentMatch && activeMatch ? (
          <>
            <div className="space-y-5">
              <div className={`inline-flex rounded-full border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] ${swapPreviewMatch ? "border-amber-200 text-amber-600" : "border-orange-200 text-orange-500"}`}>
                {displayMonthLabel} {swapPreviewMatch ? "swap preview" : "crate reveal"}
              </div>
              <div>
                <h1 className="text-4xl font-semibold tracking-tight text-stone-950">{swapPreviewMatch ? `Swap preview: ${activeMatch.game.title}` : `This month’s match: ${activeMatch.game.title}`}</h1>
                <p className="mt-4 text-lg leading-8 text-stone-600">
                  {swapPreviewMatch
                    ? `You marked ${currentMatch.game.title} for return, so the page is now spotlighting ${activeMatch.game.title} as the first backup candidate at ${Math.round(activeMatch.confidence * 100)}% fit.`
                    : `Crafted for ${profile.idealPlayerCount}-player nights, your current ${currentPlanName} tier, and a fit score of ${Math.round(activeMatch.confidence * 100)}%.`}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.5rem] border border-orange-100 bg-white px-5 py-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Play time</div>
                  <div className="mt-2 text-xl font-semibold text-stone-950">{activeMatch.game.playTime} min</div>
                </div>
                <div className="rounded-[1.5rem] border border-orange-100 bg-white px-5 py-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Players</div>
                  <div className="mt-2 text-xl font-semibold text-stone-950">{activeMatch.game.minPlayers}-{activeMatch.game.maxPlayers}</div>
                </div>
                <div className="rounded-[1.5rem] border border-orange-100 bg-white px-5 py-4 shadow-sm">
                  <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Complexity</div>
                  <div className="mt-2 text-xl font-semibold text-stone-950">{activeMatch.game.complexity.toFixed(1)} / 5</div>
                </div>
              </div>
              {swapPreviewMatch && (
                <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50/70 px-5 py-4 text-sm leading-7 text-stone-700">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">Original reveal on hold</div>
                  <p className="mt-2">
                    {currentMatch.game.title} remains the released candidate until you change the saved decision. This hero preview shows the first backup title that would step in if you keep the return selection.
                  </p>
                </div>
              )}
              <GameCover game={activeMatch.game} />
            </div>

            <div className="space-y-6">
              <div className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-[0_28px_70px_-44px_rgba(154,52,18,0.4)]">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">Why this game?</p>
                <h2 className="mt-2 text-2xl font-semibold text-stone-950">A transparent explanation, not vague AI magic</h2>
                <ul className="mt-5 space-y-3 text-sm leading-7 text-stone-600">
                  {activeMatch.reasons.map((reason) => (
                    <li key={reason} className="flex gap-3 rounded-2xl border border-orange-100 bg-orange-50/60 px-4 py-3">
                      <span className="mt-0.5 text-orange-500">✦</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  {activeMatch.game.mechanics.map((mechanic) => (
                    <span key={mechanic} className="rounded-full border border-orange-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-stone-600">
                      {mechanic.replace(/-/g, " ")}
                    </span>
                  ))}
                </div>
              </div>

              <ComponentErrorBoundary sectionName="Box decision">
                <BoxDecisionPanel
                  gameSlug={currentMatch.game.slug}
                  monthLabel={monthLabel}
                  initialDecision={decision}
                  swapPreview={primarySwapCandidate
                    ? {
                        title: primarySwapCandidate.game.title,
                        confidence: Math.round(primarySwapCandidate.confidence * 100),
                        reason: primarySwapCandidate.reasons[0] ?? "It is the highest-ranked backup candidate for your current taste profile.",
                      }
                    : null}
                />
              </ComponentErrorBoundary>
            </div>
          </>
        ) : null}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-[0_28px_70px_-44px_rgba(154,52,18,0.4)]">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">Past boxes</p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-950">Your recent crate history</h2>
          <div className="mt-5 space-y-4">
            {pastBoxes.length ? (
              pastBoxes.map((box) => (
                <div key={box.boxMonth} className="rounded-[1.5rem] border border-orange-100 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold uppercase tracking-[0.18em] text-orange-500">{formatMonthLabel(box.boxMonth)}</div>
                      <div className="mt-1 text-lg font-semibold text-stone-950">{box.game?.title ?? box.gameSlug}</div>
                    </div>
                    <div className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-stone-700">History</div>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-stone-600">{box.note}</p>
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-orange-200 bg-orange-50/60 px-4 py-10 text-center text-sm text-stone-600">
                No past crates yet. Once your first delivery lands, this timeline will explain how each month shaped your shelf.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {boxStatus === "ready" ? (
            <div className="rounded-[2rem] border border-orange-100 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">{swapPreviewMatch ? "More backup matches" : "Backup matches"}</p>
              <h2 className="mt-2 text-2xl font-semibold text-stone-950">{swapPreviewMatch ? "If the swap preview changes, these still stay on deck" : "If inventory shifts, these stay on deck"}</h2>
              <div className="mt-5 space-y-4">
                {backupAlternatives.length ? (
                  backupAlternatives.map((alternative) => (
                    <div key={alternative.game.slug} className="rounded-[1.5rem] border border-white/80 bg-white/90 p-4 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-semibold text-stone-950">{alternative.game.title}</div>
                        <div className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">{Math.round(alternative.confidence * 100)}% fit</div>
                      </div>
                      <p className="mt-2 text-sm text-stone-600">{alternative.reasons[0]}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.5rem] border border-dashed border-orange-200 bg-white/80 px-4 py-10 text-center text-sm text-stone-600">
                    No backup candidates are ready right now. As more compatible titles clear collection and budget filters, they will appear here.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-[2rem] border border-orange-100 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">Review lane guidance</p>
              <h2 className="mt-2 text-2xl font-semibold text-stone-950">Why this month stayed in review-needed status</h2>
              <p className="mt-3 text-sm leading-7 text-stone-600">
                The current shortlist never crossed the {Math.round(reviewThreshold * 100)}% release bar, so the system paused before promising a pick. That protects trust when the catalog fit is still fuzzy.
              </p>
              <div className="mt-5 rounded-[1.5rem] border border-white/80 bg-white/90 p-4 text-sm leading-7 text-stone-700 shadow-sm">
                Once a candidate is manually cleared, this panel will switch back to backup alternatives and the keep / return preview will unlock automatically.
              </div>
            </div>
          )}
          <div className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">Operational state</p>
            <h2 className="mt-2 text-2xl font-semibold text-stone-950">Review-needed status</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              {boxStatus === "pending-review" && reviewCandidates.length === 0
                ? "The engine could not release a confident shortlist on its own, so a curator needs to intervene before this month’s reveal goes live."
                : `${reviewQueueSize} low-confidence candidate${reviewQueueSize === 1 ? "" : "s"} currently sit below the release bar.`}
              {boxStatus === "ready"
                ? " Your current preview cleared the confidence threshold, so it auto-finalized for subscriber review."
                : reviewCandidates.length > 0
                  ? ` Your current shortlist is still below the ${Math.round(reviewThreshold * 100)}% release bar, so the reveal stays paused until a candidate is manually cleared.`
                  : ""}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
