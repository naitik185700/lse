import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase } from "@shared/db/store";
import { requireApiAuth } from "@/lib/auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, "leads:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await request.json()) as {
    note?: string;
    type?: "CALL" | "WHATSAPP" | "EMAIL" | "SYSTEM";
  };

  if (!body.note?.trim()) {
    return NextResponse.json({ error: "Note text is required." }, { status: 400 });
  }

  const updated = await mutateDatabase((db) => {
    const lead = db.leads.find((l) => l.id === id);
    if (!lead) return null;
    const now = new Date().toISOString();
    const note = {
      id: `ln-${crypto.randomUUID().slice(0, 8)}`,
      authorId: auth.user.id,
      authorName: auth.user.name,
      note: body.note!.trim(),
      type: body.type || ("CALL" as const),
      createdAt: now,
    };
    lead.notes.unshift(note);
    lead.updatedAt = now;

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "LEAD_NOTE_ADDED",
      resource: "lead",
      resourceId: lead.id,
      details: `Added ${note.type} note on ${lead.fullName}.`,
      status: "SUCCESS",
    });

    return lead;
  });

  if (!updated) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  return NextResponse.json({ lead: updated });
}
