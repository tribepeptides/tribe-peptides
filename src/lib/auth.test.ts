import { test } from "node:test";
import assert from "node:assert/strict";

import { hashPassword, verifyPassword } from "./auth-password";
import { handleAuthLogin, handleAuthLogout, handleAuthMe, handleAuthSignup } from "./auth.server";
import { redirectSearch, safeRedirectPath } from "./auth-redirect";
import { checkoutGate } from "./checkout-gate";

function jsonRequest(path: string, body?: unknown, cookie?: string): Request {
  const headers = new Headers({ "content-type": "application/json" });
  if (cookie) headers.set("cookie", cookie);
  return new Request(`http://127.0.0.1${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function cookieFrom(response: Response): string {
  const header = response.headers.get("set-cookie") ?? "";
  const match = header.match(/tribe_session=([^;]*)/);
  return match?.[1] ? `tribe_session=${match[1]}` : "";
}

test("password hashes verify with the original password only", () => {
  const stored = hashPassword("correct-horse");
  assert.equal(verifyPassword("correct-horse", stored), true);
  assert.equal(verifyPassword("wrong-password", stored), false);
  assert.notEqual(stored, hashPassword("correct-horse"));
});

test("safe redirect paths keep checkout and reject open redirects", () => {
  assert.equal(safeRedirectPath("/checkout"), "/checkout");
  assert.equal(safeRedirectPath("https://evil.example"), "/researcher-account");
  assert.equal(safeRedirectPath("//evil.example"), "/researcher-account");
  assert.deepEqual(redirectSearch("/checkout"), { redirect: "/checkout" });
  assert.deepEqual(redirectSearch("https://evil.example"), {});
});

test("checkout waits for auth, then gates signed-out visitors", () => {
  assert.equal(checkoutGate(false, false), "loading");
  assert.equal(checkoutGate(true, false), "sign-in");
  assert.equal(checkoutGate(true, true), "checkout");
});

test("signup, login, me, and logout work against researcher accounts", async () => {
  const email = `researcher-${Date.now()}@example.com`;
  const signup = await handleAuthSignup(
    jsonRequest("/api/auth/signup", {
      email: ` ${email.toUpperCase()} `,
      password: "research-pass",
      fullName: "Ada Researcher",
    }),
  );
  assert.equal(signup.status, 200);
  const signupBody = (await signup.json()) as { user: { email: string; fullName: string } };
  assert.equal(signupBody.user.email, email);
  assert.equal(signupBody.user.fullName, "Ada Researcher");
  const signupCookie = cookieFrom(signup);
  assert.match(signup.headers.get("set-cookie") ?? "", /HttpOnly/);
  assert.match(signup.headers.get("set-cookie") ?? "", /SameSite=Lax/);

  const duplicate = await handleAuthSignup(
    jsonRequest("/api/auth/signup", {
      email,
      password: "research-pass",
      fullName: "Ada Researcher",
    }),
  );
  assert.equal(duplicate.status, 409);

  const badLogin = await handleAuthLogin(
    jsonRequest("/api/auth/login", { email, password: "wrong-password" }),
  );
  assert.equal(badLogin.status, 401);

  const login = await handleAuthLogin(
    jsonRequest("/api/auth/login", { email, password: "research-pass" }),
  );
  assert.equal(login.status, 200);
  const loginCookie = cookieFrom(login);

  const me = await handleAuthMe(jsonRequest("/api/auth/me", undefined, loginCookie));
  const meBody = (await me.json()) as { user: { email: string } | null };
  assert.equal(meBody.user?.email, email);

  const anonymous = await handleAuthMe(jsonRequest("/api/auth/me"));
  const anonymousBody = (await anonymous.json()) as { user: null };
  assert.equal(anonymousBody.user, null);

  const logout = await handleAuthLogout(jsonRequest("/api/auth/logout", {}, loginCookie));
  assert.equal(logout.status, 200);
  const afterLogout = await handleAuthMe(jsonRequest("/api/auth/me", undefined, loginCookie));
  const afterBody = (await afterLogout.json()) as { user: null };
  assert.equal(afterBody.user, null);

  const stillSignedUp = await handleAuthMe(jsonRequest("/api/auth/me", undefined, signupCookie));
  const stillBody = (await stillSignedUp.json()) as { user: { email: string } | null };
  assert.equal(stillBody.user?.email, email);
});

test("signup rejects a short password and a missing name", async () => {
  const short = await handleAuthSignup(
    jsonRequest("/api/auth/signup", {
      email: "short@example.com",
      password: "1234567",
      fullName: "Ada Researcher",
    }),
  );
  assert.equal(short.status, 400);

  const unnamed = await handleAuthSignup(
    jsonRequest("/api/auth/signup", {
      email: "name@example.com",
      password: "research-pass",
      fullName: "  ",
    }),
  );
  assert.equal(unnamed.status, 400);
});
