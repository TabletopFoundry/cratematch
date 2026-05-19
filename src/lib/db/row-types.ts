/** Row interfaces matching the SQLite schema for type-safe query results. */

export interface GameRow {
  slug: string;
  title: string;
  year: number;
  description: string;
  themes: string;      // JSON-encoded string[]
  mechanics: string;   // JSON-encoded string[]
  min_players: number;
  max_players: number;
  play_time: number;
  complexity: number;
  price: number;
}

export interface UserProfileRow {
  user_id: string;
  name: string;
  plan_id: string;
  ideal_player_count: number;
  ideal_play_time: number;
  complexity_target: number;
  onboarding_complete: number; // SQLite stores booleans as 0/1
  billing_status: string;
  scheduled_action: string;
  scheduled_action_month: string | null;
}

export interface QuizAnswerRow {
  game_slug: string;
  rating: string;
}

export interface UserThemeRow {
  theme: string;
}

export interface UserMechanicRow {
  mechanic: string;
}

export interface UserCollectionRow {
  game_slug: string;
}

export interface PastBoxRow {
  box_month: string;
  game_slug: string;
  note: string;
}

export interface BoxDecisionRow {
  decision: string;
}

export interface BoxFeedbackRow {
  box_month: string;
  game_slug: string;
  rating: number;
  tags: string; // JSON-encoded string[]
  comment: string;
}
