import test from "node:test";
import assert from "node:assert/strict";

import {
  buildCollectionSearchSummary,
  getCollectionSearchResults,
  normalizeCollectionSearchValue,
} from "./collection-search.ts";

test("normalizeCollectionSearchValue treats spaces and punctuation consistently", () => {
  assert.equal(normalizeCollectionSearchValue("Worker Placement!"), "worker placement");
  assert.equal(normalizeCollectionSearchValue("worker-placement"), "worker placement");
});

test("getCollectionSearchResults matches human-readable mechanic phrases against hyphenated catalog values", () => {
  const { visibleGames } = getCollectionSearchResults({
    availableGames: [
      {
        slug: "lost-ruins-of-arnak",
        title: "Lost Ruins of Arnak",
        description: "",
        year: 2020,
        themes: ["adventure"],
        mechanics: ["worker-placement", "deck-building"],
        minPlayers: 1,
        maxPlayers: 4,
        playTime: 90,
        complexity: 3,
        price: 60,
      },
    ],
    ownedSlugs: new Set<string>(),
    search: "worker placement",
  });

  assert.deepEqual(visibleGames.map((game) => game.slug), ["lost-ruins-of-arnak"]);
});

test("buildCollectionSearchSummary reports capped result counts accurately", () => {
  assert.equal(
    buildCollectionSearchSummary({
      search: "nature",
      totalMatches: 12,
      visibleMatches: 8,
    }),
    "Showing 8 of 12 matches for “nature”. Refine the search to narrow the list.",
  );
});
