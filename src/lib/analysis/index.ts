import { findCity } from "../cities";
import { hourInIndia } from "../time";
import type { Story, Tone, ToneReading } from "../types";
import { groupSameEvent } from "./clusters";
import { findRecurringNames, type NameCount } from "./names";
import { classifyTopic, topicLabel, type TopicId } from "./topics";
import { readTone } from "./tone";

export interface AnalysedStory extends Story {
  topic: TopicId;
  topicLabel: string;
  reading: ToneReading;
  /** 0 to 23 in Indian time, or null when undated. */
  hour: number | null;
  /** Other outlets' reports of the same event. */
  alsoReportedBy: { id: string; source: string; title: string; link: string | null }[];
}

export interface Count<Id extends string = string> {
  id: Id;
  label: string;
  count: number;
}

export interface NewsReport {
  stories: AnalysedStory[];
  topics: Count<TopicId>[];
  tones: Record<Tone, number>;
  sources: Count[];
  hours: number[];
  names: NameCount[];
  briefing: string[];
}

function tally<Id extends string>(items: { id: Id; label: string }[]): Count<Id>[] {
  const counts = new Map<Id, Count<Id>>();
  for (const { id, label } of items) {
    const entry = counts.get(id);
    if (entry) entry.count += 1;
    else counts.set(id, { id, label, count: 1 });
  }
  return [...counts.values()].sort(
    (a, b) =>
      Number(a.id === "other") - Number(b.id === "other") || b.count - a.count || a.label.localeCompare(b.label),
  );
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function writeBriefing(city: string, report: Omit<NewsReport, "briefing">): string[] {
  const { stories, topics, tones, sources } = report;
  const total = stories.length;
  if (total === 0) return [];
  if (total < 4) return [`We found ${plural(total, "recent story", "recent stories")} about ${city}, too few to show a pattern.`];

  const lines: string[] = [];

  const [first, second, third] = topics.filter((topic) => topic.id !== "other");
  if (!first || first.count < 2) {
    lines.push(`No single topic stands out in ${city}. The ${total} stories are spread widely.`);
  } else if (third?.count === first.count) {
    const tied = topics.filter((topic) => topic.id !== "other" && topic.count === first.count).length;
    lines.push(`No single topic stands out in ${city}. ${tied} topics tie at ${first.count} stories each.`);
  } else if (second?.count === first.count) {
    lines.push(
      `Two topics share the most coverage in ${city}: ${lowerFirst(first.label)}, and ${lowerFirst(second.label)}, with ${first.count} of ${total} stories each.`,
    );
  } else {
    const clearSecond = second && second.count > 1 && second.count > (third?.count ?? 0);
    lines.push(
      `The biggest topic in ${city} is ${lowerFirst(first.label)}, with ${first.count} of ${total} stories.` +
        (clearSecond ? ` Next is ${lowerFirst(second.label)}, with ${second.count}.` : ""),
    );
  }

  if (tones.negative > tones.positive * 1.25) {
    lines.push(`More stories use negative wording (${tones.negative}) than positive (${tones.positive}).`);
  } else if (tones.positive > tones.negative * 1.25) {
    lines.push(`More stories use positive wording (${tones.positive}) than negative (${tones.negative}).`);
  } else {
    lines.push(`Positive and negative wording are close to even, at ${tones.positive} and ${tones.negative}.`);
  }

  const widest = stories.reduce((a, b) => (b.alsoReportedBy.length > a.alsoReportedBy.length ? b : a));
  const outlets = new Set([widest.source, ...widest.alsoReportedBy.map((s) => s.source)]).size;
  if (outlets > 1) lines.push(`The most widely reported story, carried by ${outlets} outlets, is “${widest.title}”.`);

  if (sources[0].count / total >= 0.4 && sources.length > 1) {
    lines.push(`${sources[0].label} published ${sources[0].count} of the ${total}, so this picture leans on one outlet.`);
  }
  return lines;
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export function analyse(city: string, input: Story[]): NewsReport {
  const known = findCity(city);
  const cityNames = [city, ...(known?.alsoKnownAs ?? []), ...(known?.districts ?? [])];

  const stories: AnalysedStory[] = input.map((story) => {
    const topic = classifyTopic(story);
    return {
      ...story,
      topic,
      topicLabel: topicLabel(topic),
      reading: readTone(story),
      hour: story.publishedAt ? hourInIndia(story.publishedAt) : null,
      alsoReportedBy: [],
    };
  });

  for (const group of groupSameEvent(stories, cityNames)) {
    for (const story of group) {
      story.alsoReportedBy = group
        .filter((other) => other !== story && other.source !== story.source)
        .map(({ id, source, title, link }) => ({ id, source, title, link }));
    }
  }

  const hours = new Array<number>(24).fill(0);
  const tones: Record<Tone, number> = { positive: 0, neutral: 0, negative: 0 };
  for (const story of stories) {
    if (story.hour !== null) hours[story.hour] += 1;
    tones[story.reading.tone] += 1;
  }

  const report = {
    stories,
    topics: tally(stories.map((s) => ({ id: s.topic, label: s.topicLabel }))),
    tones,
    sources: tally(stories.map((s) => ({ id: s.source, label: s.source }))),
    hours,
    names: findRecurringNames(stories, cityNames),
  };
  return { ...report, briefing: writeBriefing(city, report) };
}
