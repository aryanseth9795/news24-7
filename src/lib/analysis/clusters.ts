import type { Story } from "../types";

const STOPWORDS = new Set(
  "a an and are as at after amid be been before but by for from had has have he her his how in into is it its more new no not of off on or our out over says said she so than that the their them they this to up was were what when where which who why will with you your here all about check know latest live today news update updates india indian".split(" "),
);

const SAME_EVENT_SIMILARITY = 0.4;
const MIN_SHARED_WORDS = 3;

const stem = (word: string) => (word.length > 4 ? word.replace(/(?:ing|ed|es|s)$/, "") : word);

export function titleWords(title: string, ignore: ReadonlySet<string> = new Set()): Set<string> {
  const words = title.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(words.filter((w) => w.length > 1 && !STOPWORDS.has(w) && !ignore.has(w)).map(stem));
}

/**
 * Groups stories that report the same event. Each story is compared with a
 * group's first story only, so a chain of loose matches can't merge two events.
 * The city name is ignored: it is in nearly every headline.
 */
export function groupSameEvent<T extends Pick<Story, "title">>(stories: T[], cityNames: string[]): T[][] {
  const ignore = new Set(cityNames.flatMap((name) => name.toLowerCase().split(/\s+/)));
  const groups: { words: Set<string>; members: T[] }[] = [];

  for (const story of stories) {
    const words = titleWords(story.title, ignore);
    const match = groups.find((group) => {
      const shared = [...words].filter((word) => group.words.has(word)).length;
      const total = words.size + group.words.size - shared;
      return shared >= MIN_SHARED_WORDS && shared / total >= SAME_EVENT_SIMILARITY;
    });
    if (match) match.members.push(story);
    else groups.push({ words, members: [story] });
  }
  return groups.map((group) => group.members);
}
