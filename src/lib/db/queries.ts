import { meetsOnboardingCurationRequirements } from "@/lib/onboarding";
import type { BoxDecision, Game, PlanId, QuizAnswer, RatingValue, SubscriptionAction, UserProfile } from "@/lib/types";

import { DEMO_USER_ID, getDb } from "./connection";
import { parseGame, safeParseStringArray } from "./mappers";
import type {
  BoxDecisionRow,
  BoxFeedbackRow,
  GameRow,
  PastBoxRow,
  QuizAnswerRow,
  UserCollectionRow,
  UserMechanicRow,
  UserProfileRow,
  UserThemeRow,
} from "./row-types";

export function getAllGames(): Game[] {
  return (getDb().prepare("SELECT * FROM games ORDER BY title").all() as GameRow[]).map(parseGame);
}

export function getUserProfile(userId = DEMO_USER_ID): UserProfile {
  const row = getDb().prepare("SELECT * FROM user_profile WHERE user_id = ?").get(userId) as UserProfileRow | undefined;
  if (!row) {
    throw new Error("Unable to locate demo profile.");
  }

  return {
    userId: row.user_id,
    name: row.name,
    planId: row.plan_id as PlanId,
    idealPlayerCount: row.ideal_player_count,
    idealPlayTime: row.ideal_play_time,
    complexityTarget: row.complexity_target,
    onboardingComplete: Boolean(row.onboarding_complete),
    billingStatus: row.billing_status as UserProfile["billingStatus"],
    scheduledAction: row.scheduled_action as SubscriptionAction,
    scheduledActionMonth: row.scheduled_action_month,
  };
}

export function getQuizAnswers(userId = DEMO_USER_ID): QuizAnswer[] {
  return (getDb()
    .prepare("SELECT game_slug, rating FROM quiz_answers WHERE user_id = ? ORDER BY game_slug")
    .all(userId) as QuizAnswerRow[])
    .map((row) => ({
      gameSlug: row.game_slug,
      rating: row.rating as RatingValue,
    }));
}

export function getUserThemes(userId = DEMO_USER_ID): string[] {
  return (getDb()
    .prepare("SELECT theme FROM user_themes WHERE user_id = ? ORDER BY theme")
    .all(userId) as UserThemeRow[])
    .map((row) => row.theme);
}

export function getUserMechanics(userId = DEMO_USER_ID): string[] {
  return (getDb()
    .prepare("SELECT mechanic FROM user_mechanics WHERE user_id = ? ORDER BY mechanic")
    .all(userId) as UserMechanicRow[])
    .map((row) => row.mechanic);
}

export function getCollection(userId = DEMO_USER_ID): string[] {
  return (getDb()
    .prepare("SELECT game_slug FROM user_collection WHERE user_id = ? ORDER BY game_slug")
    .all(userId) as UserCollectionRow[])
    .map((row) => row.game_slug);
}

export function getPastBoxes(userId = DEMO_USER_ID): Array<{ boxMonth: string; gameSlug: string; note: string }> {
  return (getDb()
    .prepare("SELECT box_month, game_slug, note FROM past_boxes WHERE user_id = ? ORDER BY box_month DESC")
    .all(userId) as PastBoxRow[])
    .map((row) => ({
      boxMonth: row.box_month,
      gameSlug: row.game_slug,
      note: row.note,
    }));
}

export function getDecision(boxMonth: string, userId = DEMO_USER_ID): BoxDecision {
  const row = getDb().prepare("SELECT decision FROM box_decisions WHERE user_id = ? AND box_month = ?").get(userId, boxMonth) as BoxDecisionRow | undefined;
  return (row?.decision as BoxDecision | undefined) ?? "undecided";
}

export function saveOnboarding({
  userId = DEMO_USER_ID,
  name,
  planId,
  idealPlayerCount,
  idealPlayTime,
  complexityTarget,
  themes,
  mechanics,
  answers,
}: {
  userId?: string;
  name: string;
  planId: PlanId;
  idealPlayerCount: number;
  idealPlayTime: number;
  complexityTarget: number;
  themes: string[];
  mechanics: string[];
  answers: QuizAnswer[];
}) {
  const db = getDb();
  const transaction = db.transaction(() => {
    const onboardingReady = meetsOnboardingCurationRequirements({ answers, themes, mechanics });

    db.prepare(
      `UPDATE user_profile
       SET name = ?, plan_id = ?, ideal_player_count = ?, ideal_play_time = ?, complexity_target = ?, onboarding_complete = MAX(onboarding_complete, ?), billing_status = CASE WHEN billing_status = 'trial' THEN 'active' ELSE billing_status END
       WHERE user_id = ?`
    ).run(name, planId, idealPlayerCount, idealPlayTime, complexityTarget, onboardingReady ? 1 : 0, userId);

    db.prepare("DELETE FROM quiz_answers WHERE user_id = ?").run(userId);
    db.prepare("DELETE FROM user_themes WHERE user_id = ?").run(userId);
    db.prepare("DELETE FROM user_mechanics WHERE user_id = ?").run(userId);

    const insertAnswer = db.prepare("INSERT INTO quiz_answers (user_id, game_slug, rating) VALUES (?, ?, ?)");
    answers.forEach((answer) => insertAnswer.run(userId, answer.gameSlug, answer.rating));

    const insertTheme = db.prepare("INSERT INTO user_themes (user_id, theme) VALUES (?, ?)");
    themes.forEach((theme) => insertTheme.run(userId, theme));

    const insertMechanic = db.prepare("INSERT INTO user_mechanics (user_id, mechanic) VALUES (?, ?)");
    mechanics.forEach((mechanic) => insertMechanic.run(userId, mechanic));
  });

  transaction();
}

export function updatePlan(planId: PlanId, userId = DEMO_USER_ID) {
  getDb().prepare("UPDATE user_profile SET plan_id = ?, billing_status = 'active' WHERE user_id = ?").run(planId, userId);
}

export function updateSubscriptionAction({
  action,
  effectiveMonth,
  userId = DEMO_USER_ID,
}: {
  action: SubscriptionAction;
  effectiveMonth: string | null;
  userId?: string;
}) {
  getDb()
    .prepare(
      `UPDATE user_profile
       SET scheduled_action = ?, scheduled_action_month = ?, billing_status = CASE WHEN billing_status = 'trial' THEN 'active' ELSE billing_status END
       WHERE user_id = ?`
    )
    .run(action, effectiveMonth, userId);
}

export function addCollectionGame(gameSlug: string, userId = DEMO_USER_ID) {
  getDb().prepare("INSERT OR IGNORE INTO user_collection (user_id, game_slug) VALUES (?, ?)").run(userId, gameSlug);
}

export function removeCollectionGame(gameSlug: string, userId = DEMO_USER_ID) {
  getDb().prepare("DELETE FROM user_collection WHERE user_id = ? AND game_slug = ?").run(userId, gameSlug);
}

export function saveBoxDecision({ boxMonth, gameSlug, decision, userId = DEMO_USER_ID }: { boxMonth: string; gameSlug: string; decision: BoxDecision; userId?: string }) {
  getDb()
    .prepare(
      `INSERT INTO box_decisions (user_id, box_month, game_slug, decision)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, box_month) DO UPDATE SET game_slug = excluded.game_slug, decision = excluded.decision, updated_at = CURRENT_TIMESTAMP`
    )
    .run(userId, boxMonth, gameSlug, decision);
}

export function saveFeedback({
  boxMonth,
  gameSlug,
  rating,
  tags,
  comment,
  userId = DEMO_USER_ID,
}: {
  boxMonth: string;
  gameSlug: string;
  rating: number;
  tags: string[];
  comment: string;
  userId?: string;
}) {
  getDb()
    .prepare(
      `INSERT INTO box_feedback (user_id, box_month, game_slug, rating, tags, comment)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, box_month) DO UPDATE SET game_slug = excluded.game_slug, rating = excluded.rating, tags = excluded.tags, comment = excluded.comment, created_at = CURRENT_TIMESTAMP`
    )
    .run(userId, boxMonth, gameSlug, rating, JSON.stringify(tags), comment);
}

export function gameExists(slug: string): boolean {
  const row = getDb().prepare("SELECT 1 FROM games WHERE slug = ?").get(slug);
  return row !== undefined;
}

export function getFeedback(userId = DEMO_USER_ID): Array<{ boxMonth: string; gameSlug: string; rating: number; tags: string[]; comment: string }> {
  return (getDb()
    .prepare("SELECT box_month, game_slug, rating, tags, comment FROM box_feedback WHERE user_id = ? ORDER BY box_month DESC")
    .all(userId) as BoxFeedbackRow[])
    .map((row) => ({
      boxMonth: row.box_month,
      gameSlug: row.game_slug,
      rating: row.rating,
      tags: safeParseStringArray(row.tags),
      comment: row.comment,
    }));
}
