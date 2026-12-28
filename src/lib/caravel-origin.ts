const HTTPS_ORIGIN = /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i;

export function normalizeHttpsOrigin(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    if (!url.hostname.includes(".")) return null;
    const origin = url.origin;
    return HTTPS_ORIGIN.test(origin) ? origin : null;
  } catch {
    return null;
  }
}

function refererOrigin(referer: string | null): string | null {
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

/** Public HTTPS origin for Caravel site_url and return/callback URLs. */
export function publicHttpsOrigin(request: Request): string {
  const candidates = [
    request.headers.get("origin"),
    refererOrigin(request.headers.get("referer")),
    new URL(request.url).origin,
  ];
  for (const candidate of candidates) {
    const origin = normalizeHttpsOrigin(candidate);
    if (origin) return origin;
  }
  throw new Error("Checkout opens on the published HTTPS site. Please try again from that address.");
}

export function safeCaravelCheckoutUrl(url: string): string {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.hostname !== "pay.caravelpay.app") {
    throw new Error("The payment page could not be opened. Please try again.");
  }
  return parsed.toString();
}

export function usdAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}
