"use client";

import { LocateFixed, Search } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { newsPath } from "@/lib/cities";
import { useLocate } from "./use-locate";

export function Wordmark() {
  return (
    <Link href="/" className="flex w-fit items-center gap-3 text-2xl font-extrabold tracking-tight [font-stretch:125%]">
      <Image src="/logo-mark.png" alt="" width={44} height={44} priority />
      News 24/7
    </Link>
  );
}

export function SiteHeader() {
  const router = useRouter();
  const { state, locate } = useLocate(useCallback((city: string) => router.push(newsPath(city)), [router]));

  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-5">
      <Wordmark />
      <div className="flex w-full gap-2 sm:w-auto">
        <Form
          action="/news"
          className="flex grow rounded-sm border border-muted bg-panel focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-rail"
        >
          <label htmlFor="header-city" className="sr-only">
            City
          </label>
          <input
            id="header-city"
            name="city"
            required
            maxLength={60}
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Another city"
            className="w-full min-w-0 bg-transparent px-3 py-2 outline-none placeholder:text-muted sm:w-56"
          />
          <button className="grid w-11 shrink-0 place-items-center hover:text-rail" aria-label="Show the news">
            <Search size={20} aria-hidden />
          </button>
        </Form>
        <button
          type="button"
          onClick={locate}
          disabled={state === "locating"}
          aria-label="Use my location"
          title="Use my location"
          className="grid w-11 shrink-0 place-items-center rounded-sm border border-muted bg-panel hover:text-rail disabled:opacity-60"
        >
          <LocateFixed size={20} aria-hidden className={state === "locating" ? "waiting" : undefined} />
        </button>
      </div>
      <p role="status" className="w-full empty:hidden sm:text-right">
        {state === "locating" && "Finding your city…"}
        {state === "failed" && "Your location isn’t available. Search for your city instead."}
      </p>
    </header>
  );
}
