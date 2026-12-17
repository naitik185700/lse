import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { LseDatabase, Permission } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

export function createCrmCollectionHandlers<K extends keyof LseDatabase>(options: {
  collectionKey: K;
  permission: Permission;
  idPrefix: string;
  resourceName: string;
}) {
  async function GET(request: Request) {
    const auth = await requireApiAuth(request, options.permission);
    if (!auth.ok) return auth.response;

    const db = await readDatabase();
    return NextResponse.json({
      items: db[options.collectionKey],
      clients: db.clients,
      employees: db.employees,
      financialSettings: db.financialSettings,
    });
  }

  async function POST(request: Request) {
    const auth = await requireApiAuth(request, options.permission);
    if (!auth.ok) return auth.response;

    try {
      const body = (await request.json()) as Record<string, unknown>;
      const created = await mutateDatabase((db) => {
        const list = db[options.collectionKey] as unknown as Array<Record<string, unknown>>;
        const now = new Date().toISOString();
        const item: Record<string, unknown> = {
          ...body,
          id: `${options.idPrefix}-${crypto.randomUUID().slice(0, 8)}`,
          updatedAt: now,
          createdAt: body.createdAt || now,
        };
        list.unshift(item);

        appendAuditLog(db, {
          actorId: auth.user.id,
          actorEmail: auth.user.email,
          actorRole: auth.user.role,
          action: `${options.resourceName.toUpperCase()}_CREATED`,
          resource: options.resourceName,
          resourceId: String(item.id),
          details: `Created ${options.resourceName} record (${String(item.id)}).`,
          status: "SUCCESS",
        });

        return item;
      });

      return NextResponse.json({ item: created }, { status: 201 });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create record.";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  async function PATCH(request: Request) {
    const auth = await requireApiAuth(request, options.permission);
    if (!auth.ok) return auth.response;

    try {
      const body = (await request.json()) as Record<string, unknown>;
      const id = String(body.id || "");
      if (!id) {
        return NextResponse.json({ error: "Record id is required." }, { status: 400 });
      }

      const updated = await mutateDatabase((db) => {
        const list = db[options.collectionKey] as unknown as Array<Record<string, unknown>>;
        const idx = list.findIndex((item) => item.id === id);
        if (idx === -1) return null;
        list[idx] = {
          ...list[idx],
          ...body,
          id,
          updatedAt: new Date().toISOString(),
        };

        appendAuditLog(db, {
          actorId: auth.user.id,
          actorEmail: auth.user.email,
          actorRole: auth.user.role,
          action: `${options.resourceName.toUpperCase()}_UPDATED`,
          resource: options.resourceName,
          resourceId: id,
          details: `Updated ${options.resourceName} record (${id}).`,
          status: "SUCCESS",
        });

        return list[idx];
      });

      if (!updated) {
        return NextResponse.json({ error: "Record not found." }, { status: 404 });
      }
      return NextResponse.json({ item: updated });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update record.";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  async function DELETE(request: Request) {
    const auth = await requireApiAuth(request, options.permission);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") || "";
    if (!id) {
      return NextResponse.json({ error: "Query param id is required." }, { status: 400 });
    }

    const removed = await mutateDatabase((db) => {
      const list = db[options.collectionKey] as unknown as Array<Record<string, unknown>>;
      const idx = list.findIndex((item) => item.id === id);
      if (idx === -1) return false;
      list.splice(idx, 1);

      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: `${options.resourceName.toUpperCase()}_DELETED`,
        resource: options.resourceName,
        resourceId: id,
        details: `Deleted ${options.resourceName} record (${id}).`,
        status: "SUCCESS",
      });
      return true;
    });

    if (!removed) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  }

  return { GET, POST, PATCH, DELETE };
}
