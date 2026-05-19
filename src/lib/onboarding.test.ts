import test from "node:test";
import assert from "node:assert/strict";

import { buildPersistedQuizAnswers, orderGamesBySlugSequence } from "./onboarding.ts";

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
