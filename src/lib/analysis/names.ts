import type { Story } from "../types";

export interface NameCount {
  name: string;
  storyIds: string[];
}

const IGNORED = new Set(
  "a an and the in on at of for to by from with as is it its he she they we i his her their this that these those there here after before during while when where what who why how if but or not no yes all also according meanwhile however earlier later over under amid more most many some several two three four five monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december india indian english hindi rs mr mrs ms dr sri shri today yesterday tomorrow read watch live breaking updates news image photo source file".split(" "),
);

/** Not names alone, but part of one in "Old Fort" or "New Town". */
const NOT_ALONE = new Set(["new", "old", "north", "south", "east", "west", "central", "state", "city"]);

const SENTENCE = /(?<=[.!?:;|"“”])\s+/;
/** One to seven capitalised words in a row, such as "Majestic" or "Namma Metro". Acronyms count. */
const CAPITALISED = /\b[A-Z][\p{L}\p{N}'’-]*(?:\s+[A-Z][\p{L}\p{N}'’-]*){0,6}/gu;

const isIgnored = (word: string) => IGNORED.has(word.toLowerCase());

/** In a Title Case Headline every word is capitalised, so capitals say nothing about names. */
function isTitleCase(text: string): boolean {
  const words = text.match(/\b\p{L}{4,}/gu) ?? [];
  return words.length > 0 && words.filter((w) => /^\p{Lu}/u.test(w)).length / words.length > 0.6;
}

function namesIn(text: string): { name: string; opensSentence: boolean }[] {
  return text.split(SENTENCE).flatMap((sentence) =>
    [...sentence.matchAll(CAPITALISED)].flatMap((match) => {
      let words = match[0].replace(/['’]s\b/g, "").split(/\s+/);
      let opensSentence = match.index === 0;
      while (words.length && isIgnored(words[0])) {
        words = words.slice(1);
        opensSentence = false;
      }
      while (words.length && isIgnored(words[words.length - 1])) words = words.slice(0, -1);
      const name = words.join(" ");
      return name.length > 1 && !NOT_ALONE.has(name.toLowerCase()) ? [{ name, opensSentence }] : [];
    }),
  );
}

/** People, places and organisations that turn up in at least two stories. */
export function findRecurringNames(
  stories: Pick<Story, "id" | "title" | "description" | "source">[],
  cityNames: string[],
  limit = 10,
): NameCount[] {
  const exclude = new Set([...cityNames, ...stories.map((s) => s.source)].map((n) => n.toLowerCase()));
  const found = new Map<string, { ids: Set<string>; certain: boolean }>();

  for (const story of stories) {
    const texts = [story.description ?? "", isTitleCase(story.title) ? "" : story.title];
    for (const { name, opensSentence } of texts.flatMap(namesIn)) {
      if (exclude.has(name.toLowerCase())) continue;
      const entry = found.get(name) ?? { ids: new Set<string>(), certain: false };
      entry.ids.add(story.id);
      // A lone capitalised word at the start of a sentence may be an ordinary word.
      if (!opensSentence || name.includes(" ") || /^\p{Lu}{2,}$/u.test(name)) entry.certain = true;
      found.set(name, entry);
    }
  }

  const names = [...found]
    .filter(([, entry]) => entry.certain && entry.ids.size >= 2)
    .map(([name, entry]) => ({ name, storyIds: [...entry.ids] }));

  // Drop "Metro" when "Namma Metro" already covers the same stories.
  return names
    .filter(
      (short) =>
        !names.some(
          (long) =>
            long !== short &&
            ` ${long.name} `.includes(` ${short.name} `) &&
            short.storyIds.every((id) => long.storyIds.includes(id)),
        ),
    )
    .sort((a, b) => b.storyIds.length - a.storyIds.length || a.name.localeCompare(b.name))
    .slice(0, limit);
}
