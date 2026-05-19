export type RatingValue = "loved" | "liked" | "neutral" | "disliked" | "unplayed";
export type PlanId = "discovery" | "explorer" | "collector";
export type BoxDecision = "keep" | "return" | "undecided";
export type SubscriptionAction = "none" | "skip" | "pause" | "cancel";

export interface RatingOption {
  value: RatingValue;
  label: string;
}

export interface Game {
  slug: string;
  title: string;
  year: number;
  description: string;
  themes: string[];
  mechanics: string[];
  minPlayers: number;
  maxPlayers: number;
  playTime: number;
  complexity: number;
  price: number;
}

export interface UserProfile {
  userId: string;
  name: string;
  planId: PlanId;
  idealPlayerCount: number;
  idealPlayTime: number;
  complexityTarget: number;
  onboardingComplete: boolean;
  billingStatus: "active" | "trial" | "paused";
  scheduledAction: SubscriptionAction;
  scheduledActionMonth: string | null;
}

export interface QuizAnswer {
  gameSlug: string;
  rating: RatingValue;
}

export interface BoxRecommendation {
  game: Game;
  score: number;
  confidence: number;
  reasons: string[];
  overlaps: {
    themes: string[];
    mechanics: string[];
    likedTitles: string[];
  };
}

export interface RadarDatum {
  subject: string;
  score: number;
  fullMark: number;
}

export interface CollectionInsight {
  title: string;
  body: string;
  game: Game;
}

export interface CommunityPost {
  id: string;
  name: string;
  handle: string;
  location: string;
  caption: string;
  likes: number;
  mood: string;
  accent: string;
}

export interface FeaturedReview {
  id: string;
  title: string;
  quote: string;
  author: string;
  rating: number;
}

export interface Testimonial {
  name: string;
  quote: string;
  location: string;
}
