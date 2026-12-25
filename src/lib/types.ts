export type Tone = "positive" | "neutral" | "negative";

/** A news story after the raw API response has been cleaned up. */
export interface Story {
  id: string;
  title: string;
  description: string | null;
  link: string | null;
  image: string | null;
  source: string;
  /** ISO 8601 in UTC, or null when the outlet gave no usable date. */
  publishedAt: string | null;
  categories: string[];
}

export interface ToneReading {
  tone: Tone;
  score: number;
  positiveWords: string[];
  negativeWords: string[];
}
