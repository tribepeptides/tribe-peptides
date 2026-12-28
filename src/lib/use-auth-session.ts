import { useEffect, useState } from "react";

import { fetchCurrentUser, subscribeAuthChanged, type ResearcherUser } from "@/lib/auth-client";

/**
 * Reads the signed-in researcher session from the HTTP-only cookie via /api/auth/me.
 * The lookup stays in the browser so server rendering does not flash a signed-in header.
 */
export function useAuthSession() {
  const [user, setUser] = useState<ResearcherUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      const next = await fetchCurrentUser().catch(() => null);
      if (!active) return;
      setUser(next);
      setReady(true);
    }

    void load();
    const unsubscribe = subscribeAuthChanged(() => {
      void load();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { user, session: user ? { user } : null, ready };
}
