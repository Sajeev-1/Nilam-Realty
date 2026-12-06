import { CircleUserRound } from "lucide-react";

type ActivityItem = {
  owner: string;
  action: string;
  time: string;
};

export function ActivityFeed({ items }: { items: readonly ActivityItem[] }) {
  return (
    <ol className="space-y-1">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-navy-50/50"
        >
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-navy-100 text-navy-700">
            <CircleUserRound className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 text-sm">
            <p className="text-slate-700">
              <span className="font-semibold text-navy-900">{item.owner}</span>{" "}
              {item.action}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">{item.time}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
