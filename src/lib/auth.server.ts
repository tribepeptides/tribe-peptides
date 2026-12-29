import { createHash, randomBytes, randomUUID } from "node:crypto";

import { sql } from "@/lib/db.server";
import { hashPassword, verifyPassword } from "@/lib/auth-password";

export type ResearcherUser = {
  id: string;
  email: string;
  fullName: string;
};

const COOKIE_NAME = "tribe_session";
const SESSION_MAX_AGE = 2592000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AUTH_TABLES_SQL = `
create table if not exists researcher_accounts (
  id text primary key,
  email text unique not null,
  full_name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists researcher_sessions (
  token_hash text primary key,
  account_id text not null references researcher_accounts(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists researcher_sessions_account_id_idx on researcher_sessions (account_id);
create index if not exists researcher_sessions_expires_at_idx on researcher_sessions (expires_at);
`;

let tablesReady: Promise<void> | undefined;

export function ensureResearcherAuthTables(): Promise<void> {
  tablesReady ??= (async () => {
    for (const statement of AUTH_TABLES_SQL.split(";")
      .map((part) => part.trim())
      .filter(Boolean)) {
      await sql(statement);
    }
  })().catch((error: unknown) => {
    tablesReady = undefined;
    throw error;
  });
  return tablesReady;
}

function json(body: unknown, status = 200, headers?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

function requestIsHttps(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwarded) return forwarded === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

function cookieSecure(request: Request): boolean {
  return process.env.NODE_ENV === "production" || requestIsHttps(request);
}

function sessionCookie(token: string, request: Request, maxAge = SESSION_MAX_AGE): string {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (cookieSecure(request)) parts.push("Secure");
  return parts.join("; ");
}

function clearSessionCookie(request: Request): string {
  return sessionCookie("", request, 0);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function createSession(accountId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000).toISOString();
  await sql(
    `insert into researcher_sessions (token_hash, account_id, expires_at)
     values ($1, $2, $3)`,
    [hashToken(token), accountId, expiresAt],
  );
  return token;
}

export async function getSessionUser(request: Request): Promise<ResearcherUser | null> {
  return userFromRequest(request);
}

export async function userFromRequest(request: Request): Promise<ResearcherUser | null> {
  await ensureResearcherAuthTables();
  const token = readCookie(request, COOKIE_NAME);
  if (!token) return null;
  const rows = await sql<{ id: string; email: string; full_name: string }>(
    `select a.id, a.email, a.full_name
     from researcher_sessions s
     join researcher_accounts a on a.id = s.account_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
  const row = rows[0];
  if (!row) return null;
  return { id: row.id, email: row.email, fullName: row.full_name };
}

export async function handleAuthSignup(request: Request): Promise<Response> {
  await ensureResearcherAuthTables();
  const body = await readJsonBody(request);
  if (!body) return json({ error: "Please send your name, email, and password." }, 400);

  const email = normalizeEmail(body["email"]);
  const fullName = typeof body["fullName"] === "string" ? body["fullName"].trim() : "";
  const password = typeof body["password"] === "string" ? body["password"] : "";

  if (!fullName) return json({ error: "Enter your full name." }, 400);
  if (!EMAIL_PATTERN.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (password.length < 8) return json({ error: "Choose a password of at least 8 characters." }, 400);

  const existing = await sql<{ id: string }>("select id from researcher_accounts where email = $1", [email]);
  if (existing[0]) {
    return json({ error: "An account with this email already exists. Sign in instead." }, 409);
  }

  const id = randomUUID();
  try {
    await sql(
      `insert into researcher_accounts (id, email, full_name, password_hash)
       values ($1, $2, $3, $4)`,
      [id, email, fullName, hashPassword(password)],
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.toLowerCase().includes("unique") || message.toLowerCase().includes("duplicate")) {
      return json({ error: "An account with this email already exists. Sign in instead." }, 409);
    }
    throw error;
  }

  const token = await createSession(id);
  return json(
    { user: { id, email, fullName } },
    200,
    { "set-cookie": sessionCookie(token, request) },
  );
}

export async function handleAuthLogin(request: Request): Promise<Response> {
  await ensureResearcherAuthTables();
  const body = await readJsonBody(request);
  if (!body) return json({ error: "Enter your email and password." }, 400);

  const email = normalizeEmail(body["email"]);
  const password = typeof body["password"] === "string" ? body["password"] : "";
  const rows = await sql<{ id: string; email: string; full_name: string; password_hash: string }>(
    "select id, email, full_name, password_hash from researcher_accounts where email = $1",
    [email],
  );
  const account = rows[0];
  if (!account || !verifyPassword(password, account.password_hash)) {
    return json({ error: "We couldn't sign you in. Check your email and password." }, 401);
  }

  const token = await createSession(account.id);
  return json(
    { user: { id: account.id, email: account.email, fullName: account.full_name } },
    200,
    { "set-cookie": sessionCookie(token, request) },
  );
}

export async function handleAuthLogout(request: Request): Promise<Response> {
  await ensureResearcherAuthTables();
  const token = readCookie(request, COOKIE_NAME);
  if (token) {
    await sql("delete from researcher_sessions where token_hash = $1", [hashToken(token)]);
  }
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
}

export async function handleAuthMe(request: Request): Promise<Response> {
  const user = await userFromRequest(request);
  return json({ user });
}
