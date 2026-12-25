import type { Story } from "./types";

/** The parts of a NewsData.io article we use. Any of them can be missing. */
export interface RawArticle {
  article_id?: string | null;
  title?: string | null;
  description?: string | null;
  link?: string | null;
  image_url?: string | null;
  source_name?: string | null;
  source_id?: string | null;
  pubDate?: string | null;
  category?: string[] | null;
}

const MAX_QUERY_LENGTH = 100;

export function buildQuery(city: string, otherNames: string[] = []): string {
  const terms = [city, ...otherNames].map((name) => (/\s/.test(name) ? `"${name}"` : name));
  const query = terms.join(" OR ");
  return query.length <= MAX_QUERY_LENGTH ? query : terms[0];
}

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…",
};

/** Outlets often leave markup and entities in their feeds. React escapes the result again on output. */
export function plainText(value: string | null | undefined): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (whole, dec?: string, hex?: string, name?: string) => {
      if (name) return ENTITIES[name.toLowerCase()] ?? whole;
      const code = dec ? Number.parseInt(dec, 10) : Number.parseInt(hex ?? "", 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    })
    .replace(/\s+/g, " ")
    .trim();
}

function webUrl(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

/** NewsData sends "2026-12-25 08:30:00" in UTC. */
function utcDate(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const date = new Date(`${value.trim().replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function normaliseArticles(articles: RawArticle[]): Story[] {
  const seen = new Set<string>();
  const stories: Story[] = [];

  for (const article of articles) {
    const title = plainText(article.title);
    if (!title) continue;

    const source = plainText(article.source_name) || plainText(article.source_id) || "Unknown source";
    const link = webUrl(article.link);
    const id = article.article_id || link || `${source}:${title}`;
    // One outlet often files the same story under several sections.
    const sameStory = `${source}:${title}`.toLowerCase();
    if (seen.has(id) || seen.has(sameStory)) continue;
    seen.add(id).add(sameStory);

    const description = plainText(article.description);
    stories.push({
      id,
      title,
      description: description && description !== title ? description : null,
      link,
      image: webUrl(article.image_url),
      source,
      publishedAt: utcDate(article.pubDate),
      categories: Array.isArray(article.category) ? article.category.map((c) => c.toLowerCase()) : [],
    });
  }

  return stories.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}
