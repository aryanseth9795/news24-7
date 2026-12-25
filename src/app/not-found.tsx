import Link from "next/link";
import { Wordmark } from "@/components/site-header";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-5">
      <Wordmark />
      <h1 className="mt-16 text-4xl font-bold">There’s no page here</h1>
      <p className="mt-3 text-lg">
        <Link href="/" className="text-rail underline">
          Choose a city
        </Link>{" "}
        to read its news.
      </p>
    </main>
  );
}
