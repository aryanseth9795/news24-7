"use client";

import { useState } from "react";
import { hourRange } from "@/lib/time";

const CENTRE = 160;
const FACE_RADIUS = 140;
const FIRST_BLOCK = 74;
const LAST_BLOCK = 132;
const MAX_BLOCK_DEPTH = 20;
const GAP = 2;
const DEGREES_PER_HOUR = 360 / 24;

/** Midnight at the top, clockwise. Rounded so server and browser markup match exactly. */
function point(radius: number, degrees: number): string {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return `${(CENTRE + radius * Math.cos(radians)).toFixed(2)} ${(CENTRE + radius * Math.sin(radians)).toFixed(2)}`;
}

function wedge(hour: number, inner: number, outer: number, gap = GAP): string {
  const start = hour * DEGREES_PER_HOUR;
  const end = start + DEGREES_PER_HOUR;
  // Half the gap at each side, as an angle, so the gap keeps its width at every radius.
  const trim = (radius: number) => ((gap / 2 / radius) * 180) / Math.PI;
  return [
    `M${point(inner, start + trim(inner))}`,
    `L${point(outer, start + trim(outer))}`,
    `A${outer} ${outer} 0 0 1 ${point(outer, end - trim(outer))}`,
    `L${point(inner, end - trim(inner))}`,
    `A${inner} ${inner} 0 0 0 ${point(inner, start + trim(inner))}Z`,
  ].join("");
}

interface Props {
  hours: number[];
  selected: number | null;
  onSelect: (hour: number) => void;
}

/** A 24-hour station clock. Each block is one story, stacked outward at the hour it was published. */
export function HourClock({ hours, selected, onSelect }: Props) {
  const [pointed, setPointed] = useState<number | null>(null);
  const most = Math.max(...hours);
  const blockDepth = Math.min(MAX_BLOCK_DEPTH, (LAST_BLOCK - FIRST_BLOCK) / Math.max(most, 1));
  const tied = hours.filter((count) => count === most).length > 1;
  const read = pointed ?? selected ?? hours.indexOf(most);

  return (
    <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-sm" role="group" aria-label="Stories by hour published, Indian time">
      <circle cx={CENTRE} cy={CENTRE} r={FACE_RADIUS} className="fill-page" />
      {hours.map((count, hour) => {
        const quarter = hour % 6 === 0;
        const at = hour * DEGREES_PER_HOUR;
        return (
          <g key={hour}>
            <path
              d={`M${point(FACE_RADIUS + 2, at)}L${point(FACE_RADIUS + (quarter ? 7 : 5), at)}`}
              className="stroke-muted"
              strokeWidth={quarter ? 2 : 1}
            />
            {quarter && (
              <text
                transform={`translate(${point(FACE_RADIUS + 13.5, at)})`}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-muted text-[11px] font-semibold"
              >
                {String(hour).padStart(2, "0")}
              </text>
            )}
            {count > 0 && (
              <g
                role="button"
                tabIndex={0}
                aria-pressed={selected === hour}
                aria-label={`${hourRange(hour)}, ${count} ${count === 1 ? "story" : "stories"}`}
                className="cursor-pointer outline-none [&:focus-visible>path:first-child]:stroke-ink [&:focus-visible>path:first-child]:stroke-2"
                onClick={() => onSelect(hour)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  onSelect(hour);
                }}
                onPointerEnter={() => setPointed(hour)}
                onPointerLeave={() => setPointed(null)}
                onFocus={() => setPointed(hour)}
                onBlur={() => setPointed(null)}
              >
                {/* The whole slice reacts, not only the blocks. */}
                <path d={wedge(hour, FIRST_BLOCK - 4, FACE_RADIUS)} className={pointed === hour ? "fill-line" : "fill-transparent"} />
                {Array.from({ length: count }, (_, i) => (
                  <path
                    key={i}
                    d={wedge(hour, FIRST_BLOCK + i * blockDepth, FIRST_BLOCK + (i + 1) * blockDepth - (blockDepth > 5 ? GAP : 0.5))}
                    className={selected === null || selected === hour ? "fill-rail" : "fill-neutral"}
                  />
                ))}
              </g>
            )}
          </g>
        );
      })}
      {most > 0 && (
        <g textAnchor="middle" aria-hidden className="pointer-events-none">
          <text x={CENTRE} y={CENTRE - 14} className="fill-muted text-[12px]">
            {pointed === null && selected === null ? (tied ? "One of the busiest hours" : "Busiest hour") : "Published"}
          </text>
          <text x={CENTRE} y={CENTRE + 6} className="fill-ink text-[17px] font-bold">
            {hourRange(read)}
          </text>
          <text x={CENTRE} y={CENTRE + 25} className="fill-ink text-[13px]">
            {hours[read]} {hours[read] === 1 ? "story" : "stories"}
          </text>
        </g>
      )}
    </svg>
  );
}
