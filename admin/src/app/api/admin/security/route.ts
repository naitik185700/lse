import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import { requireApiAuth, sanitizeUserForClient } from "@/lib/auth";
import { getSecurityPostureSnapshot } from "@/lib/secrets";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "security:manage");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({
    posture: getSecurityPostureSnapshot(),
    revokedSessions: db.revokedSessions.slice(0, 50),
    users: db.users.map(sanitizeUserForClient),
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "security:manage");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    action?: "REVOKE_USER_SESSIONS" | "REVOKE_ALL_SESSIONS" | "RESET_USER_2FA";
    userId?: string;
    reason?: string;
  };

  const result = await mutateDatabase((db) => {
    const now = new Date().toISOString();

    if (body.action === "REVOKE_ALL_SESSIONS") {
      db.revokedSessions.unshift({
        revokedBeforeIso: now,
        reason: body.reason || "GLOBAL_SECURITY_LOCKDOWN",
        revokedBy: auth.user.email,
        createdAt: now,
      });
      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: "GLOBAL_SESSION_REVOCATION",
        resource: "security",
        details: "Revoked all active sessions across admin portal.",
        status: "SUCCESS",
      });
      return { message: "All active sessions globally revoked." };
    }

    if (body.action === "REVOKE_USER_SESSIONS" && body.userId) {
      db.revokedSessions.unshift({
        userId: body.userId,
        revokedBeforeIso: now,
        reason: body.reason || "ADMIN_USER_SESSION_REVOKE",
        revokedBy: auth.user.email,
        createdAt: now,
      });
      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: "USER_SESSIONS_REVOKED",
        resource: "security",
        resourceId: body.userId,
        details: `Revoked active sessions for user ${body.userId}.`,
        status: "SUCCESS",
      });
      return { message: "User sessions revoked." };
    }

    if (body.action === "RESET_USER_2FA" && body.userId) {
      const target = db.users.find((u) => u.id === body.userId);
      if (!target) return null;
      target.totpEnabled = false;
      target.totpSecretEncrypted = undefined;
      target.updatedAt = now;
      db.revokedSessions.unshift({
        userId: target.id,
        revokedBeforeIso: now,
        reason: "ADMIN_2FA_RESET",
        revokedBy: auth.user.email,
        createdAt: now,
      });
      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: "USER_2FA_RESET",
        resource: "security",
        resourceId: target.id,
        details: `Reset 2FA enrollment for ${target.email}.`,
        status: "SUCCESS",
      });
      return { message: `Reset 2FA for ${target.email}.` };
    }

    return null;
  });

  if (!result) {
    return NextResponse.json({ error: "Invalid security action or target." }, { status: 400 });
  }
  return NextResponse.json(result);
}
