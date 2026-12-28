const FALLBACK_PATH = "/researcher-account";

/** Accept only same-origin relative paths such as `/checkout`. */
export function safeRedirectPath(value: unknown, fallback = FALLBACK_PATH): string {
  if (typeof value !== "string") return fallback;
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//")) return fallback;
  if (path.includes("://") || path.includes("\\")) return fallback;
  return path;
}

export function redirectSearch(value: unknown): { redirect?: string } {
  if (typeof value !== "string" || value.trim() === "") return {};
  const path = safeRedirectPath(value, "");
  return path ? { redirect: path } : {};
}
