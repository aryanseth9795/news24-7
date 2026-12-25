import "server-only";
import { cacheLife } from "next/cache";
import { findPicture, isPublicUrl } from "./page-picture";
import type { Story } from "./types";

const TIMEOUT_MS = 2500;
const MAX_REDIRECTS = 3;
/** The tags we want sit in <head>, so there is no need to download a whole article. */
const MAX_BYTES = 300_000;

async function readStart(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let html = "";
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    html += decoder.decode(value, { stream: true });
    if (html.includes("</head>")) break;
  }
  await reader.cancel().catch(() => {});
  return html;
}

/** Failures throw, so only real answers are cached. */
async function pictureFromPage(link: string): Promise<string | null> {
  "use cache";
  cacheLife("days");

  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = link;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    // Checked again after every redirect, so a link can't lead to a private address.
    if (!isPublicUrl(url)) return null;
    const response = await fetch(url, {
      redirect: "manual",
      cache: "no-store",
      signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; link-preview)", Accept: "text/html" },
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      url = new URL(location, url).href;
      continue;
    }
    if (!response.ok) throw new Error(`Page answered ${response.status}`);
    return findPicture(await readStart(response), url);
  }
  return null;
}

/** Outlets publish a picture for link previews. Use it when the news service sent none. */
export async function addMissingPictures(stories: Story[]): Promise<Story[]> {
  return Promise.all(
    stories.map(async (story) => {
      if (story.image || !story.link) return story;
      const image = await pictureFromPage(story.link).catch(() => null);
      return image ? { ...story, image } : story;
    }),
  );
}
