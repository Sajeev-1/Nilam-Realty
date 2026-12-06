"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

type DashboardShellProps = {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  areaLabel: string;
};

/**
 * Shared dashboard layout: fixed sidebar on desktop, slide-in drawer on
 * mobile, with a soft sand content background.
 */
export function DashboardShell({ sidebar, children, areaLabel }: DashboardShellProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-sand-50">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-navy-800 bg-navy-950 lg:flex">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-100 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${areaLabel} navigation`}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              className="absolute inset-y-0 left-0 flex w-72 flex-col bg-navy-950 shadow-2xl"
              onClick={(e: React.MouseEvent<HTMLDivElement>) => {
                if ((e.target as HTMLElement).closest("a")) setOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation"
                className="absolute top-4 right-3 z-10 flex size-10 cursor-pointer items-center justify-center rounded-xl text-navy-200 transition-colors hover:bg-navy-800"
              >
                <X className="size-5" />
              </button>
              {sidebar}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Open ${areaLabel} navigation`}
            className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-navy-800 transition-colors hover:bg-navy-50"
          >
            <Menu className="size-6" />
          </button>
          <Logo size="sm" />
          <span className="w-11" aria-hidden />
        </div>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
