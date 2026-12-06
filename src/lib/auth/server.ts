import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/types/supabase";

export type SessionProfile = {
  userId: string;
  email: string | null;
  profile: ProfileRow | null;
};

/**
 * Server-side session + profile lookup for layouts and pages.
 * Wrapped in React cache() so a layout and its page share one fetch
 * per request.
 */
export const getSessionProfile = cache(async (): Promise<SessionProfile | null> => {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profile as ProfileRow | null) ?? null,
  };
});
