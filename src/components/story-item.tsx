"use client";

import { useState } from "react";
import type { AnalysedStory } from "@/lib/analysis";
import { publishedLabel } from "@/lib/time";
import { TONES } from "./tone-bar";
import { TopicArt } from "./topic-art";

/** Smaller than this is a tracking pixel or a stray icon, not a photo. */
const SMALLEST_PHOTO = 80;

/** The outlet's photo, or a drawing of the topic when there is none or it won't load. */
function StoryPicture({ story, eager, className }: { story: AnalysedStory; eager: boolean; className: string }) {
  const [unusable, setUnusable] = useState(false);
  const check = (image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth < SMALLEST_PHOTO) setUnusable(true);
  };

  if (!story.image || unusable) return <TopicArt topic={story.topic} storyId={story.id} className={className} />;
  return (
    // Images come from hundreds of outlets, so there is no host list for next/image to optimise from.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // The image may have failed before React took over the page, so check on mount as well.
      ref={check}
      src={story.image}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={(event) => check(event.currentTarget)}
      onError={() => setUnusable(true)}
      className={className}
    />
  );
}

function ToneDetails({ story }: { story: AnalysedStory }) {
  const { tone, negativeWords, positiveWords } = story.reading;
  const { label, colour } = TONES.find((t) => t.id === tone)!;
  const heading = (
    <span className="inline-flex items-center gap-2">
      <span className={`size-2.5 rounded-[3px] ${colour}`} aria-hidden />
      {label} wording
    </span>
  );
  if (!negativeWords.length && !positiveWords.length) return <p className="text-muted">{heading}</p>;
  return (
    <details>
      <summary className="w-fit rounded-sm text-muted hover:text-ink">{heading}</summary>
      <dl className="mt-1 mb-1 grid grid-cols-[auto_1fr] gap-x-3">
        {negativeWords.length > 0 && (
          <>
            <dt className="text-muted">Negative words</dt>
            <dd>{negativeWords.join(", ")}</dd>
          </>
        )}
        {positiveWords.length > 0 && (
          <>
            <dt className="text-muted">Positive words</dt>
            <dd>{positiveWords.join(", ")}</dd>
          </>
        )}
      </dl>
    </details>
  );
}

export function StoryItem({ story, now, lead = false }: { story: AnalysedStory; now: string; lead?: boolean }) {
  return (
    <article>
      <StoryPicture story={story} eager={lead} className={`mb-4 w-full rounded-sm bg-line object-cover ${lead ? "aspect-video sm:aspect-2/1" : "aspect-video"}`} />
      <div className="min-w-0">
        <h3 className={lead ? "text-3xl leading-tight font-bold wrap-anywhere sm:text-4xl" : "text-xl leading-snug font-bold wrap-anywhere"}>
          {story.link ? (
            <a href={story.link} target="_blank" rel="noopener noreferrer" className="hover:text-rail hover:underline">
              {story.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            story.title
          )}
        </h3>
        {story.description && (
          <p className={`mt-2 max-w-[68ch] ${lead ? "line-clamp-5 text-lg" : "line-clamp-3"}`}>{story.description}</p>
        )}
        <p className="mt-2 text-muted">
          <span className="font-semibold text-ink">{story.source}</span>
          {story.publishedAt && <>, {publishedLabel(story.publishedAt, now)}</>}
        </p>
        <div className="mt-1 flex flex-wrap items-start gap-x-6">
          <p className="text-muted">{story.topicLabel}</p>
          <ToneDetails story={story} />
        </div>
        {story.alsoReportedBy.length > 0 && (
          <p className="mt-1 text-muted">
            Also reported by{" "}
            {story.alsoReportedBy.map((other, i) => (
              <span key={other.id}>
                {i > 0 && (i === story.alsoReportedBy.length - 1 ? " and " : ", ")}
                {other.link ? (
                  <a href={other.link} target="_blank" rel="noopener noreferrer" className="text-rail underline">
                    {other.source}
                  </a>
                ) : (
                  <span className="text-ink">{other.source}</span>
                )}
              </span>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}
