import test from "node:test";
import assert from "node:assert/strict";

import {
  buildPersistedQuizAnswers,
  countExplicitQuizRatings,
  meetsOnboardingCurationRequirements,
  orderGamesBySlugSequence,
} from "./onboarding.ts";

test("buildPersistedQuizAnswers omits unanswered games but keeps explicit unplayed ratings", () => {
  const result = buildPersistedQuizAnswers(
    [{ slug: "azul" }, { slug: "catan" }, { slug: "wingspan" }],
    {
      azul: "liked",
      wingspan: "unplayed",
    },
  );

  assert.deepEqual(result, [
    { gameSlug: "azul", rating: "liked" },
    { gameSlug: "wingspan", rating: "unplayed" },
  ]);
});

test("countExplicitQuizRatings ignores explicit unplayed responses", () => {
  assert.equal(
    countExplicitQuizRatings([
      { gameSlug: "azul", rating: "liked" },
      { gameSlug: "catan", rating: "unplayed" },
      { gameSlug: "wingspan", rating: "loved" },
    ]),
    2,
  );
});

test("meetsOnboardingCurationRequirements requires ratings, themes, and mechanics together", () => {
  const qualifyingAnswers = Array.from({ length: 12 }, (_, index) => ({
    gameSlug: `game-${index + 1}`,
    rating: "liked" as const,
  }));

  assert.equal(
    meetsOnboardingCurationRequirements({
      answers: qualifyingAnswers,
      themes: ["nature"],
      mechanics: ["worker-placement", "engine-building"],
    }),
    false,
  );

  assert.equal(
    meetsOnboardingCurationRequirements({
      answers: qualifyingAnswers,
      themes: ["nature", "fantasy"],
      mechanics: ["worker-placement", "engine-building"],
    }),
    true,
  );
});

test("orderGamesBySlugSequence follows the configured slug order and skips missing slugs", () => {
  const result = orderGamesBySlugSequence(
    [
      { slug: "wingspan", title: "Wingspan" },
      { slug: "azul", title: "Azul" },
      { slug: "catan", title: "Catan" },
    ],
    ["catan", "missing-game", "azul", "wingspan"],
  );

  assert.deepEqual(result.map((game) => game.slug), ["catan", "azul", "wingspan"]);
});
