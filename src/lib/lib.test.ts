import { afterEach, describe, expect, it, vi } from "vitest";
import { cityFromDistrict, cleanCityName, nearestCity } from "./cities";
import { cityFromCoordinates } from "./geocode";
import { getNews } from "./news";
import { buildQuery, normaliseArticles, plainText } from "./normalise";
import { findPicture, isPublicUrl } from "./page-picture";
import { publishedLabel } from "./time";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("city names", () => {
  it("cleans typed input", () => {
    expect(cleanCityName("  navi   mumbai ")).toBe("Navi Mumbai");
    expect(cleanCityName("bangalore")).toBe("Bengaluru");
    expect(cleanCityName('pune" OR (x)')).toBe("Pune OR X");
    expect(cleanCityName("  ")).toBeNull();
    expect(cleanCityName("123")).toBeNull();
    expect(cleanCityName("x".repeat(500))).toHaveLength(60);
  });

  it("turns districts into searchable cities", () => {
    expect(cityFromDistrict("Pune District")).toBe("Pune");
    expect(cityFromDistrict("Bangalore Urban")).toBe("Bengaluru");
    expect(cityFromDistrict("South Delhi")).toBe("Delhi");
    expect(cityFromDistrict("Nashik District")).toBe("Nashik");
  });

  it("finds a nearby listed city, or none", () => {
    expect(nearestCity(18.6, 73.8)?.name).toBe("Pune");
    expect(nearestCity(51.5, -0.1)).toBeNull();
  });
});

describe("normaliseArticles", () => {
  it("cleans, removes duplicates and sorts newest first", () => {
    const stories = normaliseArticles([
      { article_id: "1", title: "Old &amp; <b>bold</b>", source_name: "A", pubDate: "2026-12-24 10:00:00" },
      { article_id: "2", title: "New", source_name: "A", pubDate: "2026-12-25 10:00:00", link: "javascript:alert(1)" },
      { article_id: "2", title: "New", source_name: "A" },
      { article_id: "3", title: "new", source_name: "A" },
      { article_id: "4", title: null },
    ]);
    expect(stories.map((s) => s.title)).toEqual(["New", "Old & bold"]);
    expect(stories[0].link).toBeNull();
    expect(stories[0].publishedAt).toBe("2026-12-25T10:00:00.000Z");
  });

  it("decodes numeric entities", () => {
    expect(plainText("It&#8217;s &#x20B9;5")).toBe("It’s ₹5");
  });
});

describe("buildQuery", () => {
  it("quotes phrases and stays inside the 100 character limit", () => {
    expect(buildQuery("Bengaluru", ["Bangalore"])).toBe("Bengaluru OR Bangalore");
    expect(buildQuery("Navi Mumbai")).toBe('"Navi Mumbai"');
    expect(buildQuery("Pune", ["x".repeat(100)])).toBe("Pune");
  });
});

describe("getNews", () => {
  const page = (id: string, nextPage: string | null) =>
    Response.json({ status: "success", results: [{ article_id: id, title: `Story ${id}` }], nextPage });

  it("follows pages, stops at three, and keeps the key out of the URL", async () => {
    vi.stubEnv("SECRET_API_KEY", "test-key");
    const fetchMock = vi.fn(async (url: string) => page(new URL(url).searchParams.get("page") ?? "p0", `p${fetchMock.mock.calls.length}`));
    vi.stubGlobal("fetch", fetchMock);
    const result = await getNews("Pune", new Date());
    expect(result.ok && result.stories).toHaveLength(3);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    for (const [url] of fetchMock.mock.calls) expect(url).not.toContain("test-key");
  });

  it("keeps the first page when a later one fails", async () => {
    vi.stubEnv("SECRET_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(page("1", "next")).mockRejectedValueOnce(new Error("down")));
    const result = await getNews("Pune", new Date());
    expect(result.ok && result.stories).toHaveLength(1);
  });

  it.each([
    [401, "Unauthorized", "bad-key"],
    [429, "ApiLimitExceeded", "quota"],
    [429, "RateLimitExceeded", "busy"],
    [500, "ServerError", "unavailable"],
  ])("explains a %i %s", async (status, code, reason) => {
    vi.stubEnv("SECRET_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "error", results: { code } }, { status })));
    expect(await getNews("Pune", new Date())).toEqual({ ok: false, reason });
  });

  it("never shows sample stories in production unless asked", async () => {
    vi.stubEnv("SECRET_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(await getNews("Pune", new Date())).toEqual({ ok: false, reason: "missing-key" });
    vi.stubEnv("USE_SAMPLE_NEWS", "1");
    expect(await getNews("Pune", new Date())).toMatchObject({ ok: true, sample: true });
  });
});

describe("cityFromCoordinates", () => {
  it("uses the district and sends rounded coordinates", async () => {
    vi.stubEnv("GEO_API_KEY", "geo-key");
    const fetchMock = vi.fn(async (url: string) => {
      expect(new URL(url).searchParams.get("q")).toBe("20.01,73.79");
      return Response.json({ results: [{ components: { state_district: "Nashik District" } }] });
    });
    vi.stubGlobal("fetch", fetchMock);
    expect(await cityFromCoordinates(20.0112, 73.7902)).toBe("Nashik");
  });

  it("falls back to the nearest listed city when the service fails", async () => {
    vi.stubEnv("GEO_API_KEY", "geo-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await cityFromCoordinates(18.52, 73.86)).toBe("Pune");
  });
});

describe("article pictures", () => {
  const page = "https://paper.example.com/story/1";

  it("reads the link-preview picture whatever the attribute order", () => {
    expect(findPicture(`<meta content='/a.jpg?w=1&amp;h=2' property='og:image'>`, page)).toBe(
      "https://paper.example.com/a.jpg?w=1&h=2",
    );
    expect(findPicture('<meta name="twitter:image" content="https://cdn.example.com/b.jpg"/>', page)).toBe(
      "https://cdn.example.com/b.jpg",
    );
    expect(findPicture('<meta property="og:title" content="Hello">', page)).toBeNull();
    expect(findPicture('<meta property="og:image" content="javascript:alert(1)">', page)).toBeNull();
  });

  it("refuses private and odd addresses", () => {
    for (const url of [
      "http://localhost/", "http://127.0.0.1/", "http://169.254.169.254/latest", "http://[::1]/", "http://2130706433/",
      "http://db.internal/", "https://example.com:8080/", "https://a:b@example.com/", "file:///etc/passwd", "nonsense",
    ]) {
      expect(isPublicUrl(url), url).toBe(false);
    }
    expect(isPublicUrl(page)).toBe(true);
  });
});

describe("publishedLabel", () => {
  const now = "2026-12-25T12:00:00.000Z";
  it.each([
    ["2026-12-25T11:59:30.000Z", "Just now"],
    ["2026-12-25T11:20:00.000Z", "40 minutes ago"],
    ["2026-12-25T11:00:00.000Z", "1 hour ago"],
    ["2026-12-24T11:00:00.000Z", "24 Dec, 16:30"],
  ])("%s -> %s", (iso, label) => expect(publishedLabel(iso, now)).toBe(label));
});
