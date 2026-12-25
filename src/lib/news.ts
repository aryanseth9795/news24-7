import "server-only";
import { findCity } from "./cities";
import { buildQuery, normaliseArticles, type RawArticle } from "./normalise";
import { addMissingPictures } from "./pictures";
import { sampleStories } from "./sample";
import type { Story } from "./types";

const ENDPOINT = "https://newsdata.io/api/1/latest";
/** The free plan returns 10 stories a page and charges one credit per page. */
const PAGES = 3;
const REFRESH_SECONDS = 30 * 60;

export type NewsFailure = "missing-key" | "bad-key" | "quota" | "busy" | "unavailable";

export type NewsResult =
  | { ok: true; stories: Story[]; sample: boolean }
  | { ok: false; reason: NewsFailure };

interface LatestResponse {
  results?: RawArticle[] | { code?: string };
  nextPage?: string | null;
}

async function fetchPage(
  query: string,
  key: string,
  page?: string,
): Promise<{ articles: RawArticle[]; nextPage: string | null } | { failure: NewsFailure }> {
  const params = new URLSearchParams({ q: query, country: "in", language: "en" });
  if (page) params.set("page", page);

  let response: Response;
  let data: LatestResponse;
  try {
    response = await fetch(`${ENDPOINT}?${params}`, {
      headers: { "X-ACCESS-KEY": key },
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(10_000),
    });
    data = (await response.json()) as LatestResponse;
  } catch (error) {
    console.error("News request failed:", error instanceof Error ? error.name : "unknown error");
    return { failure: "unavailable" };
  }

  if (response.ok && Array.isArray(data.results)) {
    return { articles: data.results, nextPage: data.nextPage ?? null };
  }

  const code = Array.isArray(data.results) ? undefined : data.results?.code;
  console.error(`NewsData answered ${response.status}${code ? ` (${code})` : ""}`);
  if (response.status === 401) return { failure: "bad-key" };
  if (response.status === 429) return { failure: code === "RateLimitExceeded" ? "busy" : "quota" };
  return { failure: "unavailable" };
}

export async function getNews(city: string, now: Date): Promise<NewsResult> {
  const key = process.env.SECRET_API_KEY;
  if (!key) {
    // Made-up stories must never reach real readers by accident.
    const allowSample = process.env.NODE_ENV !== "production" || process.env.USE_SAMPLE_NEWS === "1";
    return allowSample
      ? { ok: true, stories: sampleStories(city, now), sample: true }
      : { ok: false, reason: "missing-key" };
  }

  const query = buildQuery(city, findCity(city)?.alsoKnownAs);
  const articles: RawArticle[] = [];
  let page: string | undefined;

  for (let i = 0; i < PAGES; i++) {
    const result = await fetchPage(query, key, page);
    if ("failure" in result) {
      // A later page failing is no reason to throw away the earlier ones.
      if (i === 0) return { ok: false, reason: result.failure };
      break;
    }
    articles.push(...result.articles);
    if (!result.nextPage) break;
    page = result.nextPage;
  }

  return { ok: true, stories: await addMissingPictures(normaliseArticles(articles)), sample: false };
}
