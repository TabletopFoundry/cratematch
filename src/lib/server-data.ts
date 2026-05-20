import { AUTO_FINALIZE_CONFIDENCE_THRESHOLD, needsMerchandiserReview } from "@/lib/box-presentation";
import { COMMUNITY_POSTS, FEATURED_REVIEWS, FAQ_ITEMS, HOW_IT_WORKS, PLAN_DETAILS, QUIZ_GAME_SLUGS, TESTIMONIALS } from "@/lib/catalog";
import { addCollectionGame, getAllGames, getCollection, getDecision, getFeedback, getPastBoxes, getQuizAnswers, getUserMechanics, getUserProfile, getUserThemes, removeCollectionGame, saveFeedback, saveBoxDecision, saveOnboarding, updatePlan, updateSubscriptionAction } from "@/lib/db";
import { orderGamesBySlugSequence } from "@/lib/onboarding";
import { buildCollectionInsights, buildTasteRadar, getRecommendations } from "@/lib/recommendations";
import type { BoxDecision, PlanId, QuizAnswer, SubscriptionAction, UserProfile } from "@/lib/types";

function formatMonthValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function addMonths(date: Date, months: number) {
  const nextDate = new Date(date);
  nextDate.setDate(1);
  nextDate.setMonth(nextDate.getMonth() + months);
  return nextDate;
}

function formatLongDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getCurrentBoxMonthValue() {
  return formatMonthValue(new Date());
}

export function getNextCycleMonth() {
  return formatMonthValue(addMonths(new Date(), 1));
}

/** Fetches only profile-level data (no recommendations). */
function getProfileData() {
  const profile = getUserProfile();
  const answers = getQuizAnswers();
  const themes = getUserThemes();
  const mechanics = getUserMechanics();
  return { profile, answers, themes, mechanics };
}

/** Fetches full user state including recommendations. Use only when recommendations are needed. */
function getFullUserState() {
  const { profile, answers, themes, mechanics } = getProfileData();
  const ownedSlugs = getCollection();
  const pastBoxes = getPastBoxes();
  const shippedSlugs = pastBoxes.map((box) => box.gameSlug);
  const catalog = getAllGames();
  const recommendations = getRecommendations({
    catalog,
    profile,
    answers,
    preferredThemes: themes,
    preferredMechanics: mechanics,
    ownedSlugs,
    shippedSlugs,
  });

  return { profile, answers, themes, mechanics, ownedSlugs, pastBoxes, catalog, recommendations };
}

export function getLandingPageSnapshot() {
  const profile = getUserProfile();
  let featuredMatch: ReturnType<typeof getFullUserState>["recommendations"][number] | undefined;
  let featuredMatchStatus: "needs-onboarding" | "pending-review" | "ready" = "needs-onboarding";

  if (profile.onboardingComplete) {
    const { recommendations } = getFullUserState();
    const topRecommendation = recommendations[0];

    if (topRecommendation && !needsMerchandiserReview(topRecommendation.confidence)) {
      featuredMatch = topRecommendation;
      featuredMatchStatus = "ready";
    } else {
      featuredMatchStatus = "pending-review";
    }
  }

  return {
    featuredMatch,
    featuredMatchStatus,
    testimonials: TESTIMONIALS,
    faq: FAQ_ITEMS,
    plans: Object.values(PLAN_DETAILS),
    howItWorks: HOW_IT_WORKS,
    stats: [
      { label: "active subscribers", value: "3,240" },
      { label: "match satisfaction", value: "94%" },
      { label: "duplicate catches", value: "11,802" },
    ],
  };
}

export function getOnboardingSnapshot() {
  const { profile, answers, themes, mechanics } = getProfileData();
  const catalog = getAllGames();
  const quizSlugs = new Set<string>(QUIZ_GAME_SLUGS);

  return {
    profile,
    answers,
    themes,
    mechanics,
    quizGames: orderGamesBySlugSequence(catalog.filter((game) => quizSlugs.has(game.slug)), QUIZ_GAME_SLUGS),
    allThemes: [...new Set(catalog.flatMap((game) => game.themes))].sort(),
    allMechanics: [...new Set(catalog.flatMap((game) => game.mechanics))].sort(),
    radarData: buildTasteRadar({ answers, themes, mechanics, profile }),
  };
}

export function getPlansSnapshot() {
  const profile = getUserProfile();
  const currentDate = new Date();
  const nextCycleDate = addMonths(currentDate, 1);

  return {
    profile,
    plans: Object.values(PLAN_DETAILS),
    cutoff: "20th at 11:59 PM local time",
    subscription: {
      billingStatus: profile.billingStatus,
      currentCycleMonth: formatMonthValue(currentDate),
      nextCycleMonth: formatMonthValue(nextCycleDate),
      nextBillingDate: formatLongDate(new Date(nextCycleDate.getFullYear(), nextCycleDate.getMonth(), 1)),
      scheduledAction: profile.scheduledAction,
      scheduledActionMonth: profile.scheduledActionMonth,
    },
  };
}

export function getBoxSnapshot() {
  const profile = getUserProfile();
  if (!profile.onboardingComplete) {
    return {
      profile,
      boxStatus: "needs-onboarding" as const,
      currentMatch: undefined,
      alternatives: [] as ReturnType<typeof getRecommendations>,
      reviewCandidates: [] as ReturnType<typeof getRecommendations>,
      pastBoxes: [] as { boxMonth: string; gameSlug: string; note: string; game: ReturnType<typeof getAllGames>[number] | undefined }[],
      decision: "undecided" as BoxDecision,
      monthLabel: getCurrentBoxMonthValue(),
      reviewQueueSize: 0,
      reviewThreshold: AUTO_FINALIZE_CONFIDENCE_THRESHOLD,
    };
  }

  const { recommendations, pastBoxes, catalog } = getFullUserState();
  const topRecommendation = recommendations[0];
  const reviewPending = needsMerchandiserReview(topRecommendation?.confidence);
  const currentMatch = reviewPending ? undefined : topRecommendation;
  const gameMap = new Map(catalog.map((game) => [game.slug, game]));

  return {
    profile,
    boxStatus: reviewPending ? ("pending-review" as const) : ("ready" as const),
    currentMatch,
    alternatives: reviewPending ? [] : recommendations.slice(1, 4),
    reviewCandidates: reviewPending ? recommendations.slice(0, 3) : [],
    pastBoxes: pastBoxes.map((box) => ({ ...box, game: gameMap.get(box.gameSlug) })),
    decision: currentMatch ? getDecision(getCurrentBoxMonthValue()) : "undecided",
    monthLabel: getCurrentBoxMonthValue(),
    reviewQueueSize: recommendations.filter((item) => needsMerchandiserReview(item.confidence)).length,
    reviewThreshold: AUTO_FINALIZE_CONFIDENCE_THRESHOLD,
  };
}

export function getCollectionSnapshot() {
  const { catalog, ownedSlugs, recommendations, mechanics } = getFullUserState();
  const ownedSet = new Set(ownedSlugs);
  const ownedGames = catalog.filter((game) => ownedSet.has(game.slug));

  return {
    ownedGames,
    availableGames: catalog,
    recommendations: recommendations.slice(0, 5),
    insights: buildCollectionInsights({
      catalog,
      recommendations,
      ownedSlugs,
      preferredMechanics: mechanics,
    }),
  };
}

export function getCommunitySnapshot() {
  return {
    posts: COMMUNITY_POSTS,
    reviews: FEATURED_REVIEWS,
    stats: [
      { label: "unboxing shares this month", value: "426" },
      { label: "5-star curation ratings", value: "1,182" },
      { label: "avg. shelf fit score", value: "4.7 / 5" },
    ],
  };
}

export function persistOnboarding(payload: {
  name: string;
  planId: PlanId;
  idealPlayerCount: number;
  idealPlayTime: number;
  complexityTarget: number;
  themes: string[];
  mechanics: string[];
  answers: QuizAnswer[];
}) {
  saveOnboarding(payload);
}

export function persistPlan(planId: PlanId) {
  updatePlan(planId);
}

export function persistSubscriptionAction(action: SubscriptionAction) {
  updateSubscriptionAction({
    action,
    effectiveMonth: action === "none" ? null : getNextCycleMonth(),
  });
}

export function persistCollection(action: "add" | "remove", gameSlug: string) {
  if (action === "add") {
    addCollectionGame(gameSlug);
  } else {
    removeCollectionGame(gameSlug);
  }
}

export function persistBoxDecision(decision: BoxDecision, gameSlug: string, monthLabel?: string) {
  saveBoxDecision({ boxMonth: monthLabel ?? getCurrentBoxMonthValue(), decision, gameSlug });
}

export function getCurrentBoxMonth() {
  return getCurrentBoxMonthValue();
}

/** Returns the slug of the top recommendation for the current user, or null if none. */
export function getCurrentRecommendationSlug(): string | null {
  const profile = getUserProfile();
  if (!profile.onboardingComplete) return null;
  const { recommendations } = getFullUserState();
  const topRecommendation = recommendations[0];
  return topRecommendation && !needsMerchandiserReview(topRecommendation.confidence)
    ? topRecommendation.game.slug
    : null;
}

export function getProfileSummaryLine(profile: UserProfile, themes: string[], mechanics: string[]) {
  const themePart = themes.length ? `with ${themes.slice(0, 2).join(" and ")} themes` : "with no themes selected yet";
  const mechanicPart = mechanics.length ? `${mechanics.slice(0, 2).join(" and ")} mechanics` : "no mechanics selected yet";
  return `${profile.name}'s crate aims for ${profile.idealPlayerCount}-player nights, ~${profile.idealPlayTime} minutes, and ${profile.complexityTarget.toFixed(1)}/5 complexity ${themePart} plus ${mechanicPart}.`;
}

export function getFeedbackSnapshot() {
  const profile = getUserProfile();
  const pastBoxes = getPastBoxes();
  const catalog = getAllGames();
  const feedback = getFeedback();
  const feedbackMap = new Map(feedback.map((f) => [f.boxMonth, f]));
  const gameMap = new Map(catalog.map((game) => [game.slug, game]));

  return {
    profile,
    pastBoxes: pastBoxes.map((box) => ({
      ...box,
      game: gameMap.get(box.gameSlug),
      feedback: feedbackMap.get(box.boxMonth) ?? null,
    })),
    currentMonth: getCurrentBoxMonthValue(),
  };
}

export function persistFeedback(payload: { boxMonth: string; gameSlug: string; rating: number; tags: string[]; comment: string }) {
  saveFeedback(payload);
}
