"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AppRole } from "@/types/supabase";

export type ClientSession = {
  userId: string;
  role: AppRole;
  name: string;
  email: string | null;
};

/** Only allow internal app paths so ?redirect= can't point off-site. */
export function safeRedirect(
  target: string | null | undefined,
  fallback: string
): string {
  if (target && target.startsWith("/") && !target.startsWith("//")) return target;
  return fallback;
}

/**
 * Live Supabase session + profile for client components (header, menus).
 * `session` is null while signed out; `ready` flips true after the first
 * auth check resolves.
 */
export function useSessionProfile() {
  const [session, setSession] = useState<ClientSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setSession(null);
        setReady(true);
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name, email")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      setSession({
        userId: user.id,
        role: (profile?.role as AppRole) ?? "owner",
        name: profile?.full_name ?? user.email ?? "Account",
        email: user.email ?? null,
      });
      setReady(true);
    }

    load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        load();
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return { session, ready };
}
