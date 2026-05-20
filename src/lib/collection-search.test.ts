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

test("getCollectionSearchResults separates already-owned matches from addable matches", () => {
  const results = getCollectionSearchResults({
    availableGames: [
      {
        slug: "azul",
        title: "Azul",
        description: "",
        year: 2017,
        themes: ["abstract"],
        mechanics: ["tile-drafting"],
        minPlayers: 2,
        maxPlayers: 4,
        playTime: 45,
        complexity: 1.8,
        price: 40,
      },
      {
        slug: "azul-summer-pavilion",
        title: "Azul: Summer Pavilion",
        description: "",
        year: 2019,
        themes: ["abstract"],
        mechanics: ["tile-drafting"],
        minPlayers: 2,
        maxPlayers: 4,
        playTime: 45,
        complexity: 1.9,
        price: 42,
      },
    ],
    ownedSlugs: new Set<string>(["azul"]),
    search: "Azul",
  });

  assert.deepEqual(results.ownedMatchingGames.map((game) => game.slug), ["azul"]);
  assert.deepEqual(results.visibleGames.map((game) => game.slug), ["azul-summer-pavilion"]);
});

test("buildCollectionSearchSummary reports capped result counts accurately", () => {
  assert.equal(
    buildCollectionSearchSummary({
      search: "nature",
      totalMatches: 12,
      visibleMatches: 8,
      ownedMatches: 2,
    }),
    "Showing 8 of 12 addable matches for “nature”. 2 matching titles are already on your shelf.",
  );
});

test("getCollectionSearchResults respects the visible limit for expandable browsing", () => {
  const results = getCollectionSearchResults({
    availableGames: [
      {
        slug: "azul",
        title: "Azul",
        description: "",
        year: 2017,
        themes: ["abstract"],
        mechanics: ["tile-drafting"],
        minPlayers: 2,
        maxPlayers: 4,
        playTime: 45,
        complexity: 1.8,
        price: 40,
      },
      {
        slug: "cascadia",
        title: "Cascadia",
        description: "",
        year: 2021,
        themes: ["nature"],
        mechanics: ["tile-drafting"],
        minPlayers: 1,
        maxPlayers: 4,
        playTime: 40,
        complexity: 1.9,
        price: 38,
      },
    ],
    ownedSlugs: new Set<string>(),
    search: "",
    visibleLimit: 1,
  });

  assert.equal(results.matchingGames.length, 2);
  assert.deepEqual(results.visibleGames.map((game) => game.slug), ["azul"]);
});

test("buildCollectionSearchSummary explains when every search hit is already owned", () => {
  assert.equal(
    buildCollectionSearchSummary({
      search: "Azul",
      totalMatches: 0,
      visibleMatches: 0,
      ownedMatches: 1,
    }),
    "The only match for “Azul” is already in your collection.",
  );
});
