const RETURN_KEY = "tribe-auth-return";

/**
 * Remembers where a researcher wanted to go before a full-page sign-in round trip
 * (Google). Only same-origin relative paths are accepted.
 */
export function rememberAuthReturn(path: string) {
  const safe = toSafePath(path);
  if (!safe) return;
  try {
    window.sessionStorage.setItem(RETURN_KEY, safe);
  } catch {
    // Storage can be unavailable in private mode; the flow still works.
  }
}

export function takeAuthReturn(): string | null {
  try {
    const stored = window.sessionStorage.getItem(RETURN_KEY);
    if (!stored) return null;
    window.sessionStorage.removeItem(RETURN_KEY);
    return toSafePath(stored);
  } catch {
    return null;
  }
}

function toSafePath(path: string): string | null {
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (path.includes("://")) return null;
  return path;
}
