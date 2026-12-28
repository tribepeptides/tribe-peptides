export type ResearcherUser = {
  id: string;
  email: string;
  fullName: string;
};

const AUTH_EVENT = "tribe-auth";

export function notifyAuthChanged() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function subscribeAuthChanged(listener: () => void) {
  window.addEventListener(AUTH_EVENT, listener);
  return () => window.removeEventListener(AUTH_EVENT, listener);
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function fetchCurrentUser(): Promise<ResearcherUser | null> {
  const response = await fetch("/api/auth/me", { credentials: "include" });
  if (!response.ok) return null;
  const body = await readJson(response);
  const user = body["user"];
  if (!user || typeof user !== "object") return null;
  const record = user as Record<string, unknown>;
  if (typeof record["id"] !== "string" || typeof record["email"] !== "string" || typeof record["fullName"] !== "string") {
    return null;
  }
  return { id: record["id"], email: record["email"], fullName: record["fullName"] };
}

export async function loginAccount(email: string, password: string): Promise<ResearcherUser> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await readJson(response);
  if (!response.ok) {
    throw new Error(typeof body["error"] === "string" ? body["error"] : "We couldn't sign you in. Check your email and password.");
  }
  const user = body["user"] as ResearcherUser | undefined;
  if (!user) throw new Error("We couldn't sign you in. Check your email and password.");
  notifyAuthChanged();
  return user;
}

export async function signupAccount(email: string, password: string, fullName: string): Promise<ResearcherUser> {
  const response = await fetch("/api/auth/signup", {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password, fullName }),
  });
  const body = await readJson(response);
  if (!response.ok) {
    throw new Error(typeof body["error"] === "string" ? body["error"] : "We couldn't create your account. Please try again.");
  }
  const user = body["user"] as ResearcherUser | undefined;
  if (!user) throw new Error("We couldn't create your account. Please try again.");
  notifyAuthChanged();
  return user;
}

export async function logoutAccount(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  notifyAuthChanged();
}
