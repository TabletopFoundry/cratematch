import type { Game } from "@/lib/types";

export const COLLECTION_SEARCH_RESULT_LIMIT = 8;

export function normalizeCollectionSearchValue(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function buildCollectionSearchableGameText(game: Pick<Game, "title" | "themes" | "mechanics">) {
  return normalizeCollectionSearchValue([
    game.title,
    ...game.themes,
    ...game.mechanics,
    ...game.mechanics.map((mechanic) => mechanic.replace(/-/g, " ")),
  ].join(" "));
}

export function getCollectionSearchResults({
  availableGames,
  ownedSlugs,
  search,
}: {
  availableGames: Game[];
  ownedSlugs: Set<string>;
  search: string;
}) {
  const normalizedSearch = normalizeCollectionSearchValue(search);

  const matchingGames = availableGames.filter((game) => {
    if (ownedSlugs.has(game.slug)) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    return buildCollectionSearchableGameText(game).includes(normalizedSearch);
  });

  return {
    matchingGames,
    visibleGames: matchingGames.slice(0, COLLECTION_SEARCH_RESULT_LIMIT),
  };
}

export function buildCollectionSearchSummary({
  search,
  totalMatches,
  visibleMatches,
}: {
  search: string;
  totalMatches: number;
  visibleMatches: number;
}) {
  const trimmedSearch = search.trim();

  if (!trimmedSearch) {
    return `Showing up to ${COLLECTION_SEARCH_RESULT_LIMIT} suggested titles you do not already own.`;
  }

  if (totalMatches === 0) {
    return `No matches for “${trimmedSearch}” yet. Try a broader title, theme, or mechanic phrase like “worker placement”.`;
  }

  if (totalMatches > visibleMatches) {
    return `Showing ${visibleMatches} of ${totalMatches} matches for “${trimmedSearch}”. Refine the search to narrow the list.`;
  }

  return `Showing ${visibleMatches} match${visibleMatches === 1 ? "" : "es"} for “${trimmedSearch}”.`;
}
