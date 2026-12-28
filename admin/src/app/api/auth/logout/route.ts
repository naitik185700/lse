import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase } from "@shared/db/store";
import {
  clearSessionCookie,
  SESSION_COOKIE_NAME,
  verifySessionTokenSignature,
} from "@/lib/auth";

export async function POST(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  const token = match ? decodeURIComponent(match.slice(SESSION_COOKIE_NAME.length + 1)) : undefined;
  const payload = verifySessionTokenSignature(token);

  if (payload) {
    await mutateDatabase((store) => {
      const now = new Date().toISOString();
      store.revokedSessions.unshift({
        sessionId: payload.sid,
        userId: payload.uid,
        revokedBeforeIso: now,
        reason: "USER_LOGOUT",
        revokedBy: payload.email,
        createdAt: now,
      });
      if (store.revokedSessions.length > 500) {
        store.revokedSessions = store.revokedSessions.slice(0, 500);
      }
      appendAuditLog(store, {
        actorId: payload.uid,
        actorEmail: payload.email,
        actorRole: payload.role,
        action: "LOGOUT",
        resource: "auth",
        details: `Session ${payload.sid} revoked on logout.`,
        status: "SUCCESS",
      });
    });
  }

  const response = NextResponse.json({ success: true });
  clearSessionCookie(response, request);
  return response;
}
