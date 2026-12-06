import { cn } from "@/lib/utils";

/** Simple CSS bar chart for dashboard mock analytics. */
export function BarChart({
  data,
  className,
}: {
  data: readonly { label: string; value: number }[];
  className?: string;
}) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className={cn("flex h-44 items-end gap-2", className)} role="img" aria-label="Bar chart">
      {data.map((d) => (
        <div key={d.label} className="group flex flex-1 flex-col items-center gap-1.5">
          <span className="text-[11px] font-semibold text-navy-800 tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
            {d.value}
          </span>
          <div
            className="w-full rounded-t-md bg-gradient-to-t from-navy-700 to-navy-500 transition-colors group-hover:from-gold-600 group-hover:to-gold-400"
            style={{ height: `${Math.max(8, (d.value / max) * 100)}%` }}
          />
          <span className="text-[11px] font-medium text-slate-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Horizontal bars, e.g. listings by district. */
export function HorizontalBars({
  data,
  className,
}: {
  data: readonly { label: string; value: number }[];
  className?: string;
}) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className={cn("space-y-3", className)} role="img" aria-label="Horizontal bar chart">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">{d.label}</span>
            <span className="font-semibold text-navy-800 tabular-nums">{d.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-navy-600 to-navy-400"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const donutColors = ["#1d4e9e", "#5c8ecd", "#c8922a", "#e9c476", "#16336a", "#94b6e1"];

/** Distribution list with colour keys, e.g. property type share. */
export function DistributionList({
  data,
  className,
}: {
  data: readonly { label: string; value: number }[];
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-4 flex h-3 w-full overflow-hidden rounded-full" role="img" aria-label="Distribution chart">
        {data.map((d, i) => (
          <div
            key={d.label}
            style={{ width: `${d.value}%`, backgroundColor: donutColors[i % donutColors.length] }}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: donutColors[i % donutColors.length] }}
              aria-hidden
            />
            <span className="flex-1 text-slate-600">{d.label}</span>
            <span className="font-semibold text-navy-800 tabular-nums">{d.value}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
