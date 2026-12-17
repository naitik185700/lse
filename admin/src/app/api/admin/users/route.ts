import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { RoleName } from "@shared/types/domain";
import { requireApiAuth, sanitizeUserForClient } from "@/lib/auth";
import { ALL_ROLES } from "@/lib/rbac";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "users:manage");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({
    users: db.users.map(sanitizeUserForClient),
    roles: ALL_ROLES,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "users:manage");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    email?: string;
    name?: string;
    role?: RoleName;
    department?: string;
    phone?: string;
    password?: string;
  };

  const email = (body.email || "").trim().toLowerCase();
  const name = (body.name || "").trim();
  const password = body.password || "";
  const role: RoleName = body.role && ALL_ROLES.includes(body.role) ? body.role : "VIEWER";

  if (!email || !name || password.length < 8) {
    return NextResponse.json(
      { error: "Valid email, name, and password (min 8 chars) are required." },
      { status: 400 }
    );
  }

  if (role === "SUPER_ADMIN" && auth.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only SUPER_ADMIN can assign SUPER_ADMIN role." },
      { status: 403 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const created = await mutateDatabase((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        throw new Error(`User with email ${email} already exists.`);
      }
      const now = new Date().toISOString();
      const user = {
        id: `usr-${crypto.randomUUID()}`,
        email,
        name,
        role,
        department: body.department?.trim() || "Operations",
        phone: body.phone?.trim(),
        passwordHash,
        totpEnabled: false,
        active: true,
        failedLoginAttempts: 0,
        createdAt: now,
        updatedAt: now,
      };
      db.users.push(user);

      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: "USER_CREATED",
        resource: "users",
        resourceId: user.id,
        details: `Created admin user ${user.email} (${user.role}).`,
        status: "SUCCESS",
      });

      return user;
    });

    return NextResponse.json({ user: sanitizeUserForClient(created) }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create user.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(request, "users:manage");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    id?: string;
    role?: RoleName;
    active?: boolean;
    department?: string;
    reset2fa?: boolean;
    newPassword?: string;
  };

  if (!body.id) {
    return NextResponse.json({ error: "User id is required." }, { status: 400 });
  }

  if (body.role === "SUPER_ADMIN" && auth.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only SUPER_ADMIN can promote to SUPER_ADMIN." },
      { status: 403 }
    );
  }

  const newHash =
    body.newPassword && body.newPassword.length >= 8
      ? await bcrypt.hash(body.newPassword, 12)
      : undefined;

  const updated = await mutateDatabase((db) => {
    const user = db.users.find((u) => u.id === body.id);
    if (!user) return null;
    const now = new Date().toISOString();

    if (body.role && ALL_ROLES.includes(body.role)) user.role = body.role;
    if (body.active !== undefined) user.active = body.active;
    if (body.department !== undefined) user.department = body.department;
    if (body.reset2fa) {
      user.totpEnabled = false;
      user.totpSecretEncrypted = undefined;
    }
    if (newHash) {
      user.passwordHash = newHash;
      user.failedLoginAttempts = 0;
      user.lockedUntil = undefined;
    }
    user.updatedAt = now;

    if (body.active === false || body.reset2fa || newHash) {
      db.revokedSessions.unshift({
        userId: user.id,
        revokedBeforeIso: now,
        reason: "ADMIN_ACCOUNT_SECURITY_UPDATE",
        revokedBy: auth.user.email,
        createdAt: now,
      });
    }

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "USER_UPDATED",
      resource: "users",
      resourceId: user.id,
      details: `Updated user ${user.email} (role=${user.role}, active=${user.active}, reset2fa=${Boolean(body.reset2fa)}).`,
      status: "SUCCESS",
    });

    return user;
  });

  if (!updated) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  return NextResponse.json({ user: sanitizeUserForClient(updated) });
}
