function readEnv(name: string): string {
  if (typeof process !== "undefined" && process.env?.[name]) {
    return process.env[name] ?? "";
  }
  return "";
}

export function supabasePublicUrl(): string {
  return (
    import.meta.env["VITE_SUPABASE_URL"] ||
    readEnv("SUPABASE_URL") ||
    readEnv("VITE_SUPABASE_URL")
  );
}

export function supabasePublishableKey(): string {
  return (
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
    readEnv("SUPABASE_PUBLISHABLE_KEY") ||
    readEnv("VITE_SUPABASE_PUBLISHABLE_KEY")
  );
}

export function supabaseServiceRoleKey(): string {
  return readEnv("SUPABASE_SERVICE_ROLE_KEY");
}

export function isSupabaseConfigured(): boolean {
  return supabasePublicUrl() !== "" && supabasePublishableKey() !== "";
}

export function isSupabaseAdminConfigured(): boolean {
  return supabasePublicUrl() !== "" && supabaseServiceRoleKey() !== "";
}

export const AUTH_UNAVAILABLE_MESSAGE =
  "Researcher accounts are not available yet. You can still browse the catalog or contact us.";
