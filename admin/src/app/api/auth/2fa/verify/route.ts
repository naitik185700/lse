import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import {
  attachSessionCookie,
  sanitizeUserForClient,
  signSessionToken,
  verifyTempAuthToken,
} from "@/lib/auth";
import { decryptTotpSecret, encryptTotpSecret, verifyTotpCode } from "@/lib/totp";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { tempToken?: string; code?: string };
    const verified = verifyTempAuthToken(body.tempToken);
    const code = (body.code || "").trim();

    if (!verified) {
      return NextResponse.json(
        { error: "Invalid or expired verification session. Please sign in again." },
        { status: 401 }
      );
    }

    const db = await readDatabase();
    const user = db.users.find((u) => u.id === verified.uid && u.active);
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    let secretBase32 = "";
    if (verified.purpose === "totp_setup") {
      if (!verified.pendingSecret) {
        return NextResponse.json(
          { error: "2FA setup secret missing. Request QR setup again." },
          { status: 400 }
        );
      }
      secretBase32 = verified.pendingSecret;
    } else {
      if (!user.totpEnabled || !user.totpSecretEncrypted) {
        return NextResponse.json(
          { error: "2FA is not yet configured on this account." },
          { status: 400 }
        );
      }
      secretBase32 = decryptTotpSecret(user.totpSecretEncrypted);
    }

    if (!verifyTotpCode(secretBase32, code, 1)) {
      await mutateDatabase((store) => {
        appendAuditLog(store, {
          actorId: user.id,
          actorEmail: user.email,
          actorRole: user.role,
          action: "2FA_VERIFICATION_FAILED",
          resource: "auth",
          details: "Invalid 6-digit TOTP authenticator code submitted.",
          status: "DENIED",
        });
      });
      return NextResponse.json(
        { error: "Invalid 6-digit authenticator code. Please try again." },
        { status: 401 }
      );
    }

    const encryptedSecret =
      verified.purpose === "totp_setup"
        ? encryptTotpSecret(secretBase32)
        : user.totpSecretEncrypted;

    const updatedUser = await mutateDatabase((store) => {
      const target = store.users.find((u) => u.id === user.id);
      if (!target) throw new Error("User disappeared during login.");
      const now = new Date().toISOString();
      target.totpEnabled = true;
      target.totpSecretEncrypted = encryptedSecret;
      target.lastLoginAt = now;
      target.updatedAt = now;

      appendAuditLog(store, {
        actorId: target.id,
        actorEmail: target.email,
        actorRole: target.role,
        action: verified.purpose === "totp_setup" ? "2FA_ENROLLED_AND_LOGIN" : "LOGIN_SUCCESS",
        resource: "auth",
        details: `Authenticated via password + RFC 6238 TOTP (${target.role}).`,
        status: "SUCCESS",
      });
      return target;
    });

    const sid = crypto.randomUUID();
    const sessionToken = signSessionToken({
      sid,
      uid: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role,
    });

    const response = NextResponse.json({
      success: true,
      user: sanitizeUserForClient(updatedUser),
    });
    attachSessionCookie(response, sessionToken, request);
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "2FA verification error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
