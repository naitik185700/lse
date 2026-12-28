import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { AdminUser, Permission, RoleName } from "@shared/types/domain";
import { hasPermission } from "./rbac";
import { getSessionSecret } from "./secrets";

export const SESSION_COOKIE_NAME = "lse_admin_session";
export const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
export const TEMP_TOKEN_TTL_SECONDS = 5 * 60; // 5 minutes

export interface SessionPayload {
  sid: string;
  uid: string;
  email: string;
  name: string;
  role: RoleName;
  iat: number;
  exp: number;
}

export interface TempAuthPayload {
  uid: string;
  email: string;
  purpose: "totp_setup" | "totp_verify";
  pendingSecret?: string;
  iat: number;
  exp: number;
}

function hmacSign(dataB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(dataB64).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signSessionToken(input: {
  sid: string;
  uid: string;
  email: string;
  name: string;
  role: RoleName;
}): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    ...input,
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = hmacSign(encoded, getSessionSecret());
  return `${encoded}.${sig}`;
}

export function verifySessionTokenSignature(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  let secret: string;
  try {
    secret = getSessionSecret();
  } catch {
    return null;
  }

  const expectedSig = hmacSign(encoded, secret);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!parsed.sid || !parsed.uid || !parsed.role || !parsed.exp || parsed.exp <= nowSec) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signTempAuthToken(input: {
  uid: string;
  email: string;
  purpose: "totp_setup" | "totp_verify";
  pendingSecret?: string;
}): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: TempAuthPayload = {
    ...input,
    iat: nowSec,
    exp: nowSec + TEMP_TOKEN_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = hmacSign(encoded, getSessionSecret());
  return `${encoded}.${sig}`;
}

export function verifyTempAuthToken(token: string | undefined): TempAuthPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  let secret: string;
  try {
    secret = getSessionSecret();
  } catch {
    return null;
  }

  const expectedSig = hmacSign(encoded, secret);
  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TempAuthPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!parsed.uid || !parsed.purpose || !parsed.exp || parsed.exp <= nowSec) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function verifyActiveSession(token: string | undefined): Promise<{
  session: SessionPayload;
  user: AdminUser;
} | null> {
  const payload = verifySessionTokenSignature(token);
  if (!payload) return null;

  const db = await readDatabase();
  const user = db.users.find((u) => u.id === payload.uid && u.active);
  if (!user) return null;

  const issuedAtMs = payload.iat * 1000;
  const isRevoked = db.revokedSessions.some((rev) => {
    if (rev.sessionId && rev.sessionId === payload.sid) return true;
    if (rev.userId && rev.userId === payload.uid) {
      const revokedMs = new Date(rev.revokedBeforeIso).getTime();
      return issuedAtMs <= revokedMs;
    }
    if (!rev.sessionId && !rev.userId) {
      const revokedMs = new Date(rev.revokedBeforeIso).getTime();
      return issuedAtMs <= revokedMs;
    }
    return false;
  });

  if (isRevoked) return null;
  return { session: payload, user };
}

function shouldUseSecureCookie(request?: Request): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  if (!request) return true;
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  const isLoopback =
    host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
  const forwardedProto = (request.headers.get("x-forwarded-proto") || "").toLowerCase();
  const isHttps = request.url.startsWith("https://") || forwardedProto === "https";
  return !(isLoopback && !isHttps);
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  request?: Request
): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse, request?: Request): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: 0,
  });
}

export async function getServerSession(): Promise<{
  session: SessionPayload;
  user: AdminUser;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyActiveSession(token);
}

export async function requireServerAuth(permission?: Permission): Promise<{
  session: SessionPayload;
  user: AdminUser;
}> {
  const active = await getServerSession();
  if (!active) {
    redirect("/login");
  }
  if (permission && !hasPermission(active.user.role, permission)) {
    redirect("/dashboard?error=forbidden");
  }
  return active;
}

export async function requireApiAuth(
  request: Request,
  permission?: Permission
): Promise<
  | { ok: true; session: SessionPayload; user: AdminUser }
  | { ok: false; response: NextResponse }
> {
  const cookieHeader = request.headers.get("cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  const token = match ? decodeURIComponent(match.slice(SESSION_COOKIE_NAME.length + 1)) : undefined;

  const active = await verifyActiveSession(token);
  if (!active) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required or session revoked." },
        { status: 401 }
      ),
    };
  }

  if (permission && !hasPermission(active.user.role, permission)) {
    await mutateDatabase((db) => {
      appendAuditLog(db, {
        actorId: active.user.id,
        actorEmail: active.user.email,
        actorRole: active.user.role,
        action: "ACCESS_DENIED",
        resource: new URL(request.url).pathname,
        details: `Denied permission ${permission} for role ${active.user.role}.`,
        status: "DENIED",
      });
    });

    return {
      ok: false,
      response: NextResponse.json(
        { error: `Forbidden: missing permission (${permission}).` },
        { status: 403 }
      ),
    };
  }

  return { ok: true, session: active.session, user: active.user };
}

export async function ensureBootstrapAdmin(): Promise<void> {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!email || !password || password.length < 8) return;

  const db = await readDatabase();
  if (db.users.length > 0) return;

  const passwordHash = await bcrypt.hash(password, 12);
  await mutateDatabase((store) => {
    if (store.users.length > 0) return;
    const now = new Date().toISOString();
    store.users.push({
      id: `usr-${crypto.randomUUID()}`,
      email,
      name: "Super Administrator",
      role: "SUPER_ADMIN",
      department: "Executive & Security",
      passwordHash,
      totpEnabled: false,
      active: true,
      failedLoginAttempts: 0,
      createdAt: now,
      updatedAt: now,
    });
    appendAuditLog(store, {
      actorId: "system",
      actorEmail: email,
      actorRole: "SYSTEM",
      action: "BOOTSTRAP_SUPER_ADMIN",
      resource: "users",
      details: `Provisioned initial SUPER_ADMIN account (${email}) from environment bootstrap.`,
      status: "SUCCESS",
    });
  });
}

export function sanitizeUserForClient(user: AdminUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department,
    phone: user.phone,
    totpEnabled: user.totpEnabled,
    active: user.active,
    failedLoginAttempts: user.failedLoginAttempts,
    lockedUntil: user.lockedUntil,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
