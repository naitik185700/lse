import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import { ensureBootstrapAdmin, signTempAuthToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    await ensureBootstrapAdmin();

    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);

    if (!user || !user.active) {
      await mutateDatabase((store) => {
        appendAuditLog(store, {
          actorId: "anonymous",
          actorEmail: email,
          actorRole: "SYSTEM",
          action: "LOGIN_FAILED",
          resource: "auth",
          details: "Failed login attempt: account not found or inactive.",
          status: "DENIED",
        });
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
      return NextResponse.json(
        { error: "Account temporarily locked due to repeated failed attempts. Try again later." },
        { status: 423 }
      );
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      await mutateDatabase((store) => {
        const target = store.users.find((u) => u.id === user.id);
        if (target) {
          target.failedLoginAttempts = (target.failedLoginAttempts || 0) + 1;
          if (target.failedLoginAttempts >= 5) {
            target.lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
          }
          target.updatedAt = new Date().toISOString();
        }
        appendAuditLog(store, {
          actorId: user.id,
          actorEmail: user.email,
          actorRole: user.role,
          action: "LOGIN_FAILED",
          resource: "auth",
          details: "Invalid password supplied.",
          status: "DENIED",
        });
      });

      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await mutateDatabase((store) => {
      const target = store.users.find((u) => u.id === user.id);
      if (target) {
        target.failedLoginAttempts = 0;
        target.lockedUntil = undefined;
        target.updatedAt = new Date().toISOString();
      }
    });

    if (!user.totpEnabled || !user.totpSecretEncrypted) {
      const tempToken = signTempAuthToken({
        uid: user.id,
        email: user.email,
        purpose: "totp_setup",
      });
      return NextResponse.json({
        requiresTotpSetup: true,
        tempToken,
        user: { email: user.email, name: user.name, role: user.role },
      });
    }

    const tempToken = signTempAuthToken({
      uid: user.id,
      email: user.email,
      purpose: "totp_verify",
    });

    return NextResponse.json({
      requiresTotp: true,
      tempToken,
      user: { email: user.email, name: user.name, role: user.role },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Authentication error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
