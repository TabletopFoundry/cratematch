import type { Game, QuizAnswer } from "@/lib/types";

export function buildPersistedQuizAnswers(
  quizGames: Array<Pick<Game, "slug">>,
  answers: Partial<Record<string, QuizAnswer["rating"]>>,
): QuizAnswer[] {
  return quizGames.flatMap((game) => {
    const rating = answers[game.slug];
    return rating === undefined ? [] : [{ gameSlug: game.slug, rating }];
  });
}

export function orderGamesBySlugSequence<T extends { slug: string }>(games: T[], slugs: readonly string[]): T[] {
  const gameBySlug = new Map(games.map((game) => [game.slug, game]));
  return slugs.flatMap((slug) => {
    const game = gameBySlug.get(slug);
    return game ? [game] : [];
  });
}
