"use client";

import { ChevronDown, X } from "lucide-react";
import { useState } from "react";
import type { AnalysedStory, NewsReport } from "@/lib/analysis";
import type { TopicId } from "@/lib/analysis/topics";
import { hourRange } from "@/lib/time";
import type { Tone } from "@/lib/types";
import { BarList } from "./bar-list";
import { HourClock } from "./hour-clock";
import { StoryItem } from "./story-item";
import { ToneBar, TONES } from "./tone-bar";

interface Filters {
  topic: TopicId | null;
  tone: Tone | null;
  hour: number | null;
  source: string | null;
  name: string | null;
}

const NO_FILTERS: Filters = { topic: null, tone: null, hour: null, source: null, name: null };
const SOURCES_SHOWN = 8;

const countStories = (n: number) => `${n} ${n === 1 ? "story" : "stories"}`;

/** Keeps the newest report of each event. The others are linked under it as "Also reported by". */
function oncePerEvent(stories: AnalysedStory[]): AnalysedStory[] {
  const covered = new Set<string>();
  return stories.filter((story) => {
    if (covered.has(story.id)) return false;
    story.alsoReportedBy.forEach((other) => covered.add(other.id));
    return true;
  });
}

export function Report({ report, now }: { report: NewsReport; now: string }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [showSummary, setShowSummary] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const { stories, topics, tones, sources, hours, names, briefing } = report;

  /** Choosing the same thing twice clears it. */
  function toggle<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: current[key] === value ? null : value }));
  }

  const nameIds = filters.name ? names.find((n) => n.name === filters.name)?.storyIds : null;
  const matches = (story: AnalysedStory) =>
    (filters.topic === null || story.topic === filters.topic) &&
    (filters.tone === null || story.reading.tone === filters.tone) &&
    (filters.hour === null || story.hour === filters.hour) &&
    (filters.source === null || story.source === filters.source) &&
    (!nameIds || nameIds.includes(story.id));
  const shown = stories.filter(matches);
  const events = oncePerEvent(shown);

  const active: { key: keyof Filters; label: string }[] = [
    filters.topic !== null && { key: "topic" as const, label: topics.find((t) => t.id === filters.topic)!.label },
    filters.tone !== null && { key: "tone" as const, label: `${TONES.find((t) => t.id === filters.tone)!.label} wording` },
    filters.hour !== null && { key: "hour" as const, label: hourRange(filters.hour) },
    filters.source !== null && { key: "source" as const, label: filters.source },
    filters.name !== null && { key: "name" as const, label: filters.name },
  ].filter((item) => item !== false);

  return (
    <>
      <section className="bg-panel">
        <div className="mx-auto max-w-6xl px-5 py-3">
          <button
            type="button"
            aria-expanded={showSummary}
            aria-controls="summary"
            onClick={() => setShowSummary((shown) => !shown)}
            className="flex items-center gap-2 rounded-sm py-1.5 text-lg font-semibold hover:text-rail"
          >
            {showSummary ? "Hide the summary and clock" : "Show the summary and clock"}
            <ChevronDown size={20} aria-hidden className={showSummary ? "rotate-180" : undefined} />
          </button>
        </div>
        <div id="summary" hidden={!showSummary}>
          <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 px-5 pt-4 pb-12 lg:grid-cols-[1fr_22rem]">
            <div>
              <h2 className="text-2xl font-bold">How the news looks</h2>
              <div className="mt-4 max-w-[52ch] space-y-3 text-xl leading-relaxed">
                {briefing.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
            <figure>
              <HourClock hours={hours} selected={filters.hour} onSelect={(hour) => toggle("hour", hour)} />
              <figcaption className="mt-3 text-center text-balance text-muted">
                When stories were published, Indian time. One block is one story. Select an hour to see only its stories.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-x-12 px-5 pt-6 pb-16 lg:grid-cols-[1fr_17rem]">
        {/* First in the page so filters come before what they change; on wide screens it sits on the right. */}
        <aside aria-label="Filter the stories" className="lg:order-last lg:pt-3">
          <button
            type="button"
            aria-expanded={showFilters}
            aria-controls="filters"
            onClick={() => setShowFilters((shown) => !shown)}
            className="flex w-full items-center justify-between rounded-sm bg-panel px-4 py-3 text-lg font-semibold lg:hidden"
          >
            {showFilters ? "Hide filters" : "Filter by topic, tone or source"}
            <ChevronDown size={20} aria-hidden className={showFilters ? "rotate-180" : undefined} />
          </button>
          <div id="filters" className={`space-y-9 pt-6 pb-4 lg:block lg:pt-0 ${showFilters ? "" : "hidden"}`}>
            <div>
              <h2 className="mb-2 text-xl font-bold">Topics</h2>
              <BarList items={topics} selected={filters.topic} onSelect={(id) => toggle("topic", id)} />
            </div>
            <div>
              <h2 className="mb-3 text-xl font-bold">Tone of the wording</h2>
              <ToneBar tones={tones} selected={filters.tone} onSelect={(tone) => toggle("tone", tone)} />
              <p className="mt-2 text-muted">
                Counts charged words in each headline and summary. It can miss irony and context.
              </p>
            </div>
            <div>
              <h2 className="mb-2 text-xl font-bold">Sources</h2>
              <BarList
                items={sources.slice(0, SOURCES_SHOWN)}
                selected={filters.source}
                onSelect={(id) => toggle("source", id)}
              />
              {sources.length > SOURCES_SHOWN && (
                <p className="mt-2 text-muted">
                  {sources.length - SOURCES_SHOWN} more {sources.length - SOURCES_SHOWN === 1 ? "source" : "sources"} with
                  fewer stories.
                </p>
              )}
            </div>
            {names.length > 0 && (
              <div>
                <h2 className="mb-3 text-xl font-bold">Names that keep coming up</h2>
                <ul className="flex flex-wrap gap-2">
                  {names.map(({ name, storyIds }) => (
                    <li key={name}>
                      <button
                        type="button"
                        aria-pressed={filters.name === name}
                        aria-label={`${name}, ${countStories(storyIds.length)}`}
                        onClick={() => toggle("name", name)}
                        className={`rounded-sm px-2.5 py-1 text-left ${filters.name === name ? "bg-rail text-white dark:text-black" : "bg-panel hover:bg-line"}`}
                      >
                        {name} <span className="font-semibold tabular-nums">{storyIds.length}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>

        <section aria-labelledby="stories" className="min-w-0">
          {/* Stays in view, so a filter is easy to see and undo from anywhere in the list. */}
          <div className="sticky top-0 z-10 mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 bg-page py-3">
            <h2 id="stories" className="text-2xl font-bold" aria-live="polite">
              {active.length ? `${shown.length} of ${countStories(stories.length)}` : `All ${countStories(stories.length)}`}
            </h2>
            {active.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilters((current) => ({ ...current, [key]: null }))}
                aria-label={`Remove filter: ${label}`}
                className="flex items-center gap-1.5 rounded-sm bg-ink py-1 pr-2 pl-3 text-panel hover:opacity-85"
              >
                {label}
                <X size={16} aria-hidden />
              </button>
            ))}
            {active.length > 1 && (
              <button type="button" onClick={() => setFilters(NO_FILTERS)} className="rounded-sm text-rail underline">
                Clear all
              </button>
            )}
            {events.length < shown.length && (
              <p className="text-muted max-sm:hidden">Reports of the same event are shown together.</p>
            )}
          </div>

          {shown.length > 0 ? (
            <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
              {events.map((story, i) => (
                <li key={story.id} className={i === 0 ? "sm:col-span-2" : undefined}>
                  <StoryItem story={story} now={now} lead={i === 0} />
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-lg">No story matches all of these. Remove a filter to see more.</p>
          )}
        </section>
      </div>
    </>
  );
}
