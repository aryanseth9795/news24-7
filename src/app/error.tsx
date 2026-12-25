"use client";

import { useEffect } from "react";
import { Wordmark } from "@/components/site-header";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-5">
      <Wordmark />
      <h1 className="mt-16 text-4xl font-bold">This page stopped working</h1>
      <p className="mt-3 text-lg">Loading it again usually fixes this.</p>
      <button onClick={retry} className="mt-6 rounded-sm bg-board px-6 py-3 text-lg font-semibold text-black">
        Load it again
      </button>
    </main>
  );
}
