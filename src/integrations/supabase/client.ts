import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import {
  AUTH_UNAVAILABLE_MESSAGE,
  isSupabaseConfigured,
  supabasePublicUrl,
  supabasePublishableKey,
} from "./config";

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function serverSupabaseUrl(publicUrl: string, supabaseKey: string): string | undefined {
  if (typeof window !== "undefined" || typeof process === "undefined") return undefined;
  const serverUrl = process.env["SUPABASE_URL"]?.replace(/\/+$/, "");
  if (!serverUrl || serverUrl === publicUrl || process.env["SUPABASE_PUBLISHABLE_KEY"] !== supabaseKey) {
    return undefined;
  }
  return serverUrl;
}

function createSupabaseFetch(supabaseUrl: string, supabaseKey: string): typeof fetch {
  const publicUrl = supabaseUrl.replace(/\/+$/, "");
  const serverUrl = serverSupabaseUrl(publicUrl, supabaseKey);
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) {
      headers.delete("Authorization");
    }

    headers.set("apikey", supabaseKey);
    if (serverUrl) {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.startsWith(`${publicUrl}/`)) {
        const target = serverUrl + url.slice(publicUrl.length);
        const request = typeof input === "string" || input instanceof URL ? target : new Request(target, input);
        return fetch(request, { ...init, headers });
      }
    }
    return fetch(input, { ...init, headers });
  };
}

function unavailableAuthError() {
  return {
    name: "AuthApiError",
    message: AUTH_UNAVAILABLE_MESSAGE,
    status: 503,
  };
}

function createUnconfiguredClient(): SupabaseClient<Database> {
  const emptySession = { data: { session: null }, error: null };
  const emptyUser = { data: { user: null }, error: null };
  const auth = {
    getSession: async () => emptySession,
    getUser: async () => emptyUser,
    onAuthStateChange: (callback: (event: string, session: null) => void) => {
      queueMicrotask(() => callback("INITIAL_SESSION", null));
      return { data: { subscription: { unsubscribe() {} } } };
    },
    signInWithPassword: async () => ({
      data: { user: null, session: null },
      error: unavailableAuthError(),
    }),
    signUp: async () => ({
      data: { user: null, session: null },
      error: unavailableAuthError(),
    }),
    signInWithOAuth: async () => ({
      data: { provider: "google", url: null },
      error: unavailableAuthError(),
    }),
    signOut: async () => ({ error: null }),
    setSession: async () => ({ data: { user: null, session: null }, error: unavailableAuthError() }),
  };

  return { auth } as unknown as SupabaseClient<Database>;
}

function createSupabaseClient(): SupabaseClient<Database> {
  if (!isSupabaseConfigured()) {
    return createUnconfiguredClient();
  }

  const url = supabasePublicUrl();
  const key = supabasePublishableKey();
  const inBrowser = typeof window !== "undefined";

  return createClient<Database>(url, key, {
    global: {
      fetch: createSupabaseFetch(url, key),
    },
    auth: {
      storage: inBrowser ? window.localStorage : undefined,
      persistSession: inBrowser,
      autoRefreshToken: inBrowser,
      detectSessionInUrl: inBrowser,
    },
  });
}

let _supabase: SupabaseClient<Database> | undefined;

export const supabase = new Proxy({} as SupabaseClient<Database>, {
  get(_, prop, receiver) {
    if (!_supabase) _supabase = createSupabaseClient();
    return Reflect.get(_supabase, prop, receiver);
  },
});

export { isSupabaseConfigured, AUTH_UNAVAILABLE_MESSAGE };
