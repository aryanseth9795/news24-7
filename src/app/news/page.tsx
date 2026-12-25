import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { AutoLocate } from "@/components/auto-locate";
import { Report } from "@/components/report";
import { SiteHeader } from "@/components/site-header";
import { StationBoard } from "@/components/station-board";
import { analyse } from "@/lib/analysis";
import { cleanCityName, FALLBACK_CITY } from "@/lib/cities";
import { getNews, type NewsFailure } from "@/lib/news";
import { clockTime } from "@/lib/time";

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export async function generateMetadata({ searchParams }: PageProps<"/news">): Promise<Metadata> {
  const city = cleanCityName(single((await searchParams).city));
  return { title: city ? `${city} news` : "Local news" };
}

export default function NewsPage({ searchParams }: PageProps<"/news">) {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={<Collecting />}>
        <CityNews searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CityNews({ searchParams }: Pick<PageProps<"/news">, "searchParams">) {
  const params = await searchParams;
  const city = cleanCityName(single(params.city));
  if (!city) return <AutoLocate />;

  return (
    <main>
      <div className="mx-auto max-w-6xl px-5 [--board-max:6rem]">
        {single(params.located) === "no" && city === FALLBACK_CITY && (
          <p className="mb-4 text-lg">Your location wasn’t available, so this is {FALLBACK_CITY}. Search for your city above.</p>
        )}
      </div>
      <Suspense key={city} fallback={<Collecting city={city} />}>
        <CityReport city={city} />
      </Suspense>
      <footer className="bg-panel">
        <p className="mx-auto max-w-6xl px-5 py-8 text-lg">
          Want more?{" "}
          <a
            href={`https://news.google.com/search?${new URLSearchParams({ q: city, hl: "en-IN", gl: "IN", ceid: "IN:en" })}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-rail underline"
          >
            Search {city} on Google News
          </a>
        </p>
      </footer>
    </main>
  );
}

function BoardFrame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-6xl px-5 [--board-max:6rem]">{children}</div>;
}

function Collecting({ city }: { city?: string }) {
  return (
    <>
      <BoardFrame>
        {city ? (
          <StationBoard city={city}>Collecting stories…</StationBoard>
        ) : (
          <>
            <div className="board h-60" />
            <div className="board-posts" aria-hidden />
          </>
        )}
      </BoardFrame>
      <div className="h-15 bg-panel" aria-hidden />
      <div className="mx-auto h-[36rem] max-w-6xl px-5 pt-22" aria-hidden>
        <div className="aspect-video rounded-sm bg-line lg:mr-80" />
      </div>
    </>
  );
}

const FAILURES: Record<NewsFailure, { title: string; help: string }> = {
  "missing-key": {
    title: "News isn’t set up on this site yet",
    help: "The site owner needs to add a NewsData.io key as SECRET_API_KEY and redeploy.",
  },
  "bad-key": {
    title: "The news service rejected this site’s key",
    help: "The site owner needs to check SECRET_API_KEY against the key in their NewsData.io account.",
  },
  quota: {
    title: "Today’s news allowance is used up",
    help: "The news service limits how many searches this site can make in a day. Cities opened in the last half hour may still load.",
  },
  busy: { title: "Too many searches at once", help: "Wait a minute, then reload the page." },
  unavailable: { title: "The news service didn’t answer", help: "Reload the page to try again." },
};

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-panel">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-3xl font-bold">{title}</h2>
        <div className="mt-3 max-w-[60ch] text-lg">{children}</div>
      </div>
    </section>
  );
}

async function CityReport({ city }: { city: string }) {
  // Tells Next.js that everything below, the clock included, belongs to this request.
  await io();
  const now = new Date();
  const result = await getNews(city, now);

  if (!result.ok) {
    const { title, help } = FAILURES[result.reason];
    return (
      <>
        <BoardFrame>
          <StationBoard city={city} />
        </BoardFrame>
        <Message title={title}>
          <p>{help}</p>
        </Message>
      </>
    );
  }

  if (result.stories.length === 0) {
    return (
      <>
        <BoardFrame>
          <StationBoard city={city} />
        </BoardFrame>
        <Message title={`No recent stories mention ${city}`}>
          <p>
            Check the spelling, or try the nearest large town. You can also{" "}
            <Link href="/" className="text-rail underline">
              pick a city from the list
            </Link>
            .
          </p>
        </Message>
      </>
    );
  }

  const report = analyse(city, result.stories);
  const { stories, sources } = report;

  return (
    <>
      <BoardFrame>
        <StationBoard city={city}>
          {stories.length} {stories.length === 1 ? "story" : "stories"} from {sources.length}{" "}
          {sources.length === 1 ? "source" : "sources"}, as of {clockTime(now.toISOString())}
        </StationBoard>
      </BoardFrame>
      {result.sample && (
        <p className="bg-ink px-5 py-3 text-center text-panel">
          These are invented sample stories, not real news. Add SECRET_API_KEY to .env.local to load the real thing.
        </p>
      )}
      <Report report={report} now={now.toISOString()} />
    </>
  );
}
