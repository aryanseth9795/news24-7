import type { CSSProperties } from "react";
import { findCity } from "@/lib/cities";

/** Local script, then Hindi, then English: the order used on Indian Railways boards. */
export function BoardScripts({ city }: { city: string }) {
  const known = findCity(city);
  if (!known) return null;
  return (
    <>
      {known.local && (
        <p className="board-script" lang={known.local.lang}>
          {known.local.text}
        </p>
      )}
      <p className="board-script" lang="hi">
        {known.hindi}
      </p>
    </>
  );
}

export const lettersStyle = (text: string) => ({ "--letters": Math.max(text.length, 4) }) as CSSProperties;

export function StationBoard({ city, children }: { city: string; children?: React.ReactNode }) {
  return (
    <div>
      <div className="board px-4 pt-5 pb-4">
        <BoardScripts city={city} />
        <h1 className="board-name mt-1" style={lettersStyle(city)}>
          {city}
        </h1>
        {children && <div className="mt-3 font-medium">{children}</div>}
      </div>
      <div className="board-posts" aria-hidden />
    </div>
  );
}
