"use client";

import { LocateFixed } from "lucide-react";
import Form from "next/form";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { CITIES, cleanCityName, newsPath } from "@/lib/cities";
import { BoardScripts, lettersStyle } from "./station-board";
import { useLocate } from "./use-locate";

const PLACEHOLDER = "Your city";

/** The home page board. Type a listed city and its other scripts are painted in above. */
export function BoardSearch() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const { state, locate } = useLocate(
    useCallback(
      (city: string) => {
        setValue(city);
        router.push(newsPath(city));
      },
      [router],
    ),
  );
  const city = cleanCityName(value);

  return (
    <Form action="/news">
      <div className="board px-4 pt-6 pb-6">
        <div className="flex min-h-20 flex-col justify-end sm:min-h-36">
          {value ? (
            city && <BoardScripts city={city} />
          ) : (
            <p className="board-script text-black/60" lang="hi" aria-hidden>
              आपका शहर
            </p>
          )}
        </div>
        <label htmlFor="board-city" className="sr-only">
          City
        </label>
        <input
          id="board-city"
          name="city"
          list="cities"
          required
          maxLength={60}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={PLACEHOLDER}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          style={lettersStyle(value || PLACEHOLDER)}
          className="board-name w-full border-b-4 border-black/80 bg-transparent pb-1 text-center placeholder:text-black/60"
        />
        <datalist id="cities">
          {CITIES.map(({ name }) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button className="rounded-sm bg-black px-6 py-3 text-lg font-semibold text-board hover:bg-black/80">
            Show the news
          </button>
          <button
            type="button"
            onClick={locate}
            disabled={state === "locating"}
            className="flex items-center gap-2 rounded-sm border-2 border-black px-5 py-3 text-lg font-semibold hover:bg-black/10 disabled:opacity-70"
          >
            <LocateFixed size={20} aria-hidden />
            {state === "locating" ? "Finding your city" : "Use my location"}
          </button>
        </div>
        <p role="status" className="mt-3 min-h-6 font-medium">
          {state === "failed" && "Your location isn’t available. Type your city instead."}
        </p>
      </div>
      <div className="board-posts" aria-hidden />
    </Form>
  );
}
