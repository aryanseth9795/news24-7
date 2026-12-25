import Link from "next/link";
import { BoardSearch } from "@/components/board-search";
import { Wordmark } from "@/components/site-header";
import { CITIES, newsPath } from "@/lib/cities";

export default function Home() {
  return (
    <>
      <header className="mx-auto max-w-5xl px-5 py-5">
        <Wordmark />
      </header>
      <main>
        <div className="mx-auto max-w-5xl px-5 pt-6 sm:pt-10">
          <div className="mb-8 flex flex-col items-center gap-x-12 gap-y-6 sm:flex-row">
            <div className="grow">
              <h1 className="text-4xl leading-tight font-bold sm:text-5xl">News that knows where you are</h1>
              <p className="mt-3 max-w-[48ch] text-xl text-muted">
                Name a city in India. You get its latest stories from many outlets, with the topics, tone, timing and
                sources laid out so you can see how it is being covered.
              </p>
            </div>
            <picture className="w-64 shrink-0 sm:w-80">
              <source srcSet="/landing-dark.svg" media="(prefers-color-scheme: dark)" />
              {/* A local SVG gains nothing from next/image, which can't switch by colour scheme. */}
              <img src="/landing.svg" alt="A person leaping to catch flying newspaper pages" width={1024} height={768} />
            </picture>
          </div>
          <BoardSearch />
        </div>
        <section className="bg-panel">
          <div className="mx-auto max-w-5xl px-5 py-12">
            <h2 className="text-2xl font-bold">Or go straight to a city</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-4">
              {CITIES.map(({ name, hindi, local }) => (
                <li key={name}>
                  <Link
                    href={newsPath(name)}
                    prefetch={false}
                    className="group flex flex-wrap items-baseline gap-x-2 rounded-sm py-2"
                  >
                    <span className="font-semibold group-hover:underline">{name}</span>
                    <span className="text-muted" lang={local?.lang ?? "hi"}>
                      {local?.text ?? hindi}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
