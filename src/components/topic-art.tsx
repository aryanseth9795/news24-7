import type { ReactNode } from "react";
import type { TopicId } from "@/lib/analysis/topics";

const YELLOW = "#ffc400";
const PINK = "#ff5678";
const BLUE = "#5b8fe0";
const WHITE = "#fff";

/** Drawn in the same black line and flat colour as the home page figure. Each scene sits on a ground line at y=76. */
const SCENES: Record<TopicId, ReactNode> = {
  transport: (
    <>
      <path d="M10 76h140M10 83h140" />
      <path d="M34 28h70c16 0 24 14 26 38H34z" fill={PINK} />
      <path d="M44 36h14v14H44zM64 36h14v14H64zM84 36h14v14H84zM105 36c8 1 12 7 14 14h-14z" fill={WHITE} />
      <path d="M34 58h95" />
      <circle cx="52" cy="70" r="6" fill={YELLOW} />
      <circle cx="74" cy="70" r="6" fill={YELLOW} />
      <circle cx="110" cy="70" r="6" fill={YELLOW} />
      <path d="M62 28l7-12 7 12M58 16h22M14 40h12M18 50h8" />
    </>
  ),
  crime: (
    <>
      <path d="M10 76h140" />
      <path d="M80 12v60M66 76l4-6h20l4 6M48 24l32-6 32 6" />
      <path d="M48 24L34 50M48 24l14 26M112 24L98 50M112 24l14 26" />
      <path d="M32 50h32c-2 9-8 13-16 13s-14-4-16-13zM96 50h32c-2 9-8 13-16 13s-14-4-16-13z" fill={YELLOW} />
      <circle cx="80" cy="14" r="5" fill={PINK} />
    </>
  ),
  weather: (
    <>
      <circle cx="104" cy="28" r="14" fill={YELLOW} />
      <path d="M104 6v4M126 28h-4M120 12l-3 3M88 12l3 3" />
      <path d="M44 54c-10 0-16-6-16-13s6-13 14-12c3-9 11-14 20-14 10 0 18 6 20 16 9-1 16 4 16 11s-6 12-14 12z" fill={WHITE} />
      <path d="M44 62l-4 9M58 62l-4 9M72 62l-4 9M86 62l-4 9" stroke={BLUE} strokeWidth="4" />
      <path d="M112 76V60M112 62c-8 0-10-6-10-10 6 0 10 4 10 10zM112 58c0-8 5-11 11-11 0 7-4 11-11 11z" fill={PINK} />
      <path d="M10 78h140" />
    </>
  ),
  politics: (
    <>
      <path d="M10 76h140" />
      <path d="M52 44h56v32H52z" fill={PINK} />
      <path d="M46 44h68l-8-10H54z" fill={WHITE} />
      <path d="M70 39h20" strokeWidth="4" />
      <path d="M70 37V12h22v25z" fill={YELLOW} />
      <path d="M75 23l4 5 8-10M62 58h36M62 66h24" />
    </>
  ),
  civic: (
    <>
      <path d="M10 76h140" />
      <path d="M24 76V38h24v38zM112 76V30h24v46z" fill={WHITE} />
      <path d="M30 46h4M38 46h4M30 56h4M38 56h4M118 40h4M126 40h4M118 50h4M126 50h4M118 60h4M126 60h4" />
      <path d="M62 34h30c8 0 12 5 12 12v4H92v-3H62z" fill={YELLOW} />
      <path d="M76 34V22M66 22h20" strokeWidth="4" />
      <path d="M54 30h8v21h-8z" fill={PINK} />
      <path d="M98 56c5 6 6 8 6 11a6 6 0 01-12 0c0-3 1-5 6-11z" fill={BLUE} />
    </>
  ),
  business: (
    <>
      <path d="M10 76h140" />
      <path d="M34 76V56h16v20z" fill={WHITE} />
      <path d="M60 76V44h16v32z" fill={YELLOW} />
      <path d="M86 76V32h16v44z" fill={PINK} />
      <path d="M112 76V20h16v56z" fill={BLUE} />
      <path d="M32 42l28-14 22-4 24-14M96 8l12 1-5 11" />
    </>
  ),
  health: (
    <>
      <path d="M10 76h140" />
      <path d="M46 76V26h68v50z" fill={WHITE} />
      <path d="M74 32h12v9h9v12h-9v9H74v-9h-9V41h9z" fill={PINK} />
      <path d="M46 26l6-10h56l6 10" fill={YELLOW} />
      <path d="M22 76V52h24M114 52h24v24M28 60h10M122 60h10" />
    </>
  ),
  education: (
    <>
      <path d="M10 76h140" />
      <path d="M80 34c-14-9-30-9-46-5v41c16-4 32-4 46 5 14-9 30-9 46-5V29c-16-4-32-4-46 5z" fill={WHITE} />
      <path d="M80 34v41M44 40c8-1 16 0 26 4M44 50c8-1 16 0 26 4M90 44c10-4 18-5 26-4M90 54c10-4 18-5 26-4" />
      <path d="M80 6l28 10-28 10-28-10z" fill={PINK} />
      <path d="M108 16v12" />
      <circle cx="108" cy="30" r="3" fill={YELLOW} />
    </>
  ),
  sport: (
    <>
      <path d="M10 76h140" />
      <path d="M92 76V34M102 76V34M112 76V34M90 32h12M102 32h12" strokeWidth="4" />
      <path d="M36 18l10-6 26 44-12 7z" fill={YELLOW} />
      <path d="M38 16l-7-11" strokeWidth="5" />
      <circle cx="78" cy="30" r="8" fill={PINK} />
      <path d="M74 24c4 3 5 8 4 13M88 18l6-5M90 26l7-2" />
    </>
  ),
  culture: (
    <>
      <path d="M10 76h140" />
      <path d="M10 14c24 12 46 12 70 0 24 12 46 12 70 0" />
      <path d="M28 21l4 11 7-9zM58 22l6 10 5-12zM96 21l5 11 6-9zM124 22l7 9 4-12z" fill={YELLOW} />
      <path d="M52 48c0-5 12-8 28-8s28 3 28 8v18c0 5-12 9-28 9s-28-4-28-9z" fill={PINK} />
      <ellipse cx="80" cy="48" rx="28" ry="8" fill={WHITE} />
      <path d="M54 54l12 18M106 54L94 72M80 57v18M66 55l14 19 14-19M44 34l26 12M116 34L90 46" />
    </>
  ),
  technology: (
    <>
      <path d="M10 76h140" />
      <path d="M80 8c12 9 16 22 14 42H66C64 30 68 17 80 8z" fill={WHITE} />
      <circle cx="80" cy="30" r="6" fill={BLUE} />
      <path d="M66 38L52 54l14-2M94 38l14 16-14-2" fill={PINK} />
      <path d="M72 50h16l-3 8 3 10-8-5-8 5 3-10z" fill={YELLOW} />
      <path d="M30 20v8M26 24h8M126 16v8M122 20h8M118 42v6M115 45h6" />
    </>
  ),
  other: (
    <>
      <path d="M10 76h140" />
      <path d="M44 14h66v62H50c-4 0-6-3-6-6z" fill={WHITE} />
      <path d="M110 30h12v40c0 4-3 6-6 6s-6-2-6-6z" fill={YELLOW} />
      <path d="M52 22h50v8H52z" fill={PINK} />
      <path d="M52 38h22v18H52z" fill={BLUE} />
      <path d="M80 40h22M80 48h22M80 56h22M52 65h50" />
    </>
  ),
};

const BACKGROUNDS = ["#ffe9a3", "#cfe0f8", "#ffd3da"];

/** Stories on one topic share a scene; the background varies so neighbours don't look identical. */
function backgroundFor(id: string): string {
  let sum = 0;
  for (const character of id) sum = (sum * 31 + character.charCodeAt(0)) % 9973;
  return BACKGROUNDS[sum % BACKGROUNDS.length];
}

export function TopicArt({ topic, storyId, className }: { topic: TopicId; storyId: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 160 90"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={className}
      style={{ background: backgroundFor(storyId) }}
      fill="none"
      stroke="#000"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {SCENES[topic]}
    </svg>
  );
}
