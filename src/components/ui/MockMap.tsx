import { MapPin, Navigation, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type MockMapProps = {
  label?: string;
  sublabel?: string;
  className?: string;
};

/** Decorative map placeholder with a Sri Lanka location feel. UI demo only. */
export function MockMap({ label, sublabel, className }: MockMapProps) {
  return (
    <div
      className={cn(
        "relative min-h-64 overflow-hidden rounded-2xl border border-slate-200 bg-[#e8efe6]",
        className
      )}
      role="img"
      aria-label={label ? `Map showing ${label}` : "Map placeholder"}
    >
      {/* Stylised map background */}
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <rect width="400" height="300" fill="#e8efe6" />
        <path d="M0 90 Q120 70 220 110 T400 95" stroke="#cbd8f0" strokeWidth="14" fill="none" />
        <path d="M0 90 Q120 70 220 110 T400 95" stroke="#f6f8fb" strokeWidth="8" fill="none" />
        <path d="M150 0 Q170 120 120 300" stroke="#ffffff" strokeWidth="6" fill="none" />
        <path d="M280 0 Q260 150 320 300" stroke="#ffffff" strokeWidth="6" fill="none" />
        <path d="M0 200 Q180 180 400 220" stroke="#ffffff" strokeWidth="5" fill="none" />
        <circle cx="70" cy="60" r="26" fill="#d4e4cf" />
        <circle cx="340" cy="240" r="34" fill="#d4e4cf" />
        <circle cx="90" cy="250" r="20" fill="#d4e4cf" />
        <path d="M330 40 q14 18 0 34 q-14 -16 0 -34z" fill="#bcd4ee" />
      </svg>

      {/* Pin */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
        <span className="absolute -bottom-1 left-1/2 size-3 -translate-x-1/2 rounded-full bg-navy-800/20 blur-[2px]" />
        <MapPin className="size-10 fill-gold-500 text-navy-800 drop-shadow-md" aria-hidden />
      </div>

      {/* Zoom controls (decorative) */}
      <div className="absolute top-3 right-3 flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <span className="flex size-8 items-center justify-center border-b border-slate-100 text-slate-500">
          <Plus className="size-4" aria-hidden />
        </span>
        <span className="flex size-8 items-center justify-center text-slate-500">
          <Minus className="size-4" aria-hidden />
        </span>
      </div>

      {label && (
        <div className="absolute right-3 bottom-3 left-3 flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-sm">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-white">
            <Navigation className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy-900">{label}</p>
            {sublabel && (
              <p className="truncate text-xs text-slate-500">{sublabel}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
