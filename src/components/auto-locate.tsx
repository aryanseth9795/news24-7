"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FALLBACK_CITY, newsPath } from "@/lib/cities";
import { locateCity } from "./use-locate";

/** /news with no city: find where the visitor is, or settle on Delhi and say so. */
export function AutoLocate() {
  const router = useRouter();

  useEffect(() => {
    let left = false;
    locateCity().then((city) => {
      if (!left) router.replace(city ? newsPath(city) : `${newsPath(FALLBACK_CITY)}&located=no`);
    });
    return () => {
      left = true;
    };
  }, [router]);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-16">
      <div className="board px-4 py-12">
        <h1 className="board-script" role="status">
          Finding your city…
        </h1>
      </div>
      <div className="board-posts" aria-hidden />
      <p className="mt-4 text-center text-lg text-muted">
        Allow location access when your browser asks, or search for a city above.
      </p>
    </main>
  );
}
