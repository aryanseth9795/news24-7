import type { Count } from "@/lib/analysis";

interface Props<Id extends string> {
  items: Count<Id>[];
  selected: Id | null;
  onSelect: (id: Id) => void;
}

/** Horizontal bars that double as filter buttons. */
export function BarList<Id extends string>({ items, selected, onSelect }: Props<Id>) {
  const most = Math.max(...items.map((item) => item.count), 1);
  return (
    <ul className="-mx-2">
      {items.map(({ id, label, count }) => (
        <li key={id}>
          <button
            type="button"
            aria-pressed={selected === id}
            aria-label={`${label}, ${count} ${count === 1 ? "story" : "stories"}`}
            onClick={() => onSelect(id)}
            className={`block w-full rounded-sm px-2 py-1.5 text-left hover:bg-panel ${selected === id ? "bg-panel" : ""}`}
          >
            <span className={`block truncate leading-snug ${selected === id ? "font-bold" : ""}`}>{label}</span>
            <span className="mt-0.5 flex items-center gap-2">
              <span
                className={`h-2.5 rounded-r-[4px] ${selected === null || selected === id ? "bg-rail" : "bg-neutral"}`}
                style={{ width: `${(count / most) * 86}%` }}
              />
              <span className="text-sm leading-none font-semibold tabular-nums">{count}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
