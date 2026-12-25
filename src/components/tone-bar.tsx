import type { Tone } from "@/lib/types";

export const TONES: { id: Tone; label: string; colour: string }[] = [
  { id: "negative", label: "Negative", colour: "bg-negative" },
  { id: "neutral", label: "Neutral", colour: "bg-neutral" },
  { id: "positive", label: "Positive", colour: "bg-rail" },
];

interface Props {
  tones: Record<Tone, number>;
  selected: Tone | null;
  onSelect: (tone: Tone) => void;
}

export function ToneBar({ tones, selected, onSelect }: Props) {
  return (
    <div>
      <div className="flex h-4 gap-0.5" aria-hidden>
        {TONES.filter(({ id }) => tones[id] > 0).map(({ id, colour }) => (
          <div
            key={id}
            className={`first:rounded-l-[4px] last:rounded-r-[4px] ${colour} ${selected && selected !== id ? "opacity-35" : ""}`}
            style={{ flexGrow: tones[id], flexBasis: 0 }}
          />
        ))}
      </div>
      <ul className="-mx-2 mt-2">
        {TONES.map(({ id, label, colour }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={selected === id}
              disabled={tones[id] === 0}
              onClick={() => onSelect(id)}
              className={`flex w-full items-center gap-2.5 rounded-sm px-2 py-1.5 text-left enabled:hover:bg-panel disabled:cursor-default disabled:text-muted ${selected === id ? "bg-panel font-bold" : ""}`}
            >
              <span className={`size-3 rounded-[3px] ${colour}`} aria-hidden />
              <span className="grow">{label}</span>
              <span className="font-semibold tabular-nums">{tones[id]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
