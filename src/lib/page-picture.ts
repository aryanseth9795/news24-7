import { plainText } from "./normalise";

/** Only ordinary web addresses: no IP addresses, ports or internal names. */
export function isPublicUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  const host = url.hostname.replace(/\.$/, "");
  return (
    (url.protocol === "https:" || url.protocol === "http:") &&
    url.port === "" &&
    !url.username &&
    /\.[a-z][a-z0-9-]*$/i.test(host) &&
    !/\.(local|localhost|internal|intranet|lan|home|test|arpa)$/i.test(host)
  );
}

const PICTURE_TAGS = ["og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src"];

/** Finds the link-preview picture in a page's HTML. */
export function findPicture(html: string, pageUrl: string): string | null {
  const found = new Map<string, string>();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = new Map<string, string>();
    for (const [, name, double, single] of tag.matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      attributes.set(name.toLowerCase(), double ?? single);
    }
    const key = (attributes.get("property") ?? attributes.get("name"))?.toLowerCase();
    const content = plainText(attributes.get("content"));
    if (key && content && !found.has(key)) found.set(key, content);
  }

  for (const tag of PICTURE_TAGS) {
    const content = found.get(tag);
    if (!content) continue;
    try {
      const picture = new URL(content, pageUrl).href;
      if (isPublicUrl(picture)) return picture;
    } catch {
      // Not a usable address. Try the next tag.
    }
  }
  return null;
}
