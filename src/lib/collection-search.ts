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
  visibleLimit = COLLECTION_SEARCH_RESULT_LIMIT,
}: {
  availableGames: Game[];
  ownedSlugs: Set<string>;
  search: string;
  visibleLimit?: number;
}) {
  const normalizedSearch = normalizeCollectionSearchValue(search);
  const matchesSearch = (game: Game) => !normalizedSearch || buildCollectionSearchableGameText(game).includes(normalizedSearch);

  const ownedMatchingGames = availableGames.filter((game) => ownedSlugs.has(game.slug) && matchesSearch(game));
  const matchingGames = availableGames.filter((game) => !ownedSlugs.has(game.slug) && matchesSearch(game));

  return {
    matchingGames,
    ownedMatchingGames,
    visibleGames: matchingGames.slice(0, visibleLimit),
  };
}

export function buildCollectionSearchSummary({
  search,
  totalMatches,
  visibleMatches,
  ownedMatches,
}: {
  search: string;
  totalMatches: number;
  visibleMatches: number;
  ownedMatches: number;
}) {
  const trimmedSearch = search.trim();

  if (!trimmedSearch) {
    if (totalMatches === 0) {
      return "You already own every title in the current catalog.";
    }

    if (totalMatches > visibleMatches) {
      return `Showing ${visibleMatches} of ${totalMatches} titles you do not already own. Use “Show more” to browse the rest.`;
    }

    return `Showing ${visibleMatches} title${visibleMatches === 1 ? "" : "s"} you do not already own.`;
  }

  if (totalMatches === 0 && ownedMatches > 0) {
    return ownedMatches === 1
      ? `The only match for “${trimmedSearch}” is already in your collection.`
      : `All ${ownedMatches} matches for “${trimmedSearch}” are already in your collection.`;
  }

  if (totalMatches === 0) {
    return `No matches for “${trimmedSearch}” yet. Try a broader title, theme, or mechanic phrase like “worker placement”.`;
  }

  if (totalMatches > visibleMatches) {
    return `Showing ${visibleMatches} of ${totalMatches} addable match${totalMatches === 1 ? "" : "es"} for “${trimmedSearch}”.${ownedMatches > 0 ? ` ${ownedMatches} matching title${ownedMatches === 1 ? " is" : "s are"} already on your shelf.` : ""}`;
  }

  return `Showing ${visibleMatches} addable match${visibleMatches === 1 ? "" : "es"} for “${trimmedSearch}”.${ownedMatches > 0 ? ` ${ownedMatches} matching title${ownedMatches === 1 ? " is" : "s are"} already on your shelf.` : ""}`;
}
