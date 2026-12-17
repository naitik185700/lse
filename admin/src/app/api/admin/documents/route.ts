import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { DocumentRecord } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "documents:read");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({ documents: db.documents });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "documents:write");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<DocumentRecord>;
  if (!body.title?.trim() || !body.clientName?.trim()) {
    return NextResponse.json(
      { error: "Document title and client name are required." },
      { status: 400 }
    );
  }

  const doc = await mutateDatabase((db) => {
    const content = body.contentPreviewText?.trim() || `Document: ${body.title}`;
    const record: DocumentRecord = {
      id: `doc-${crypto.randomUUID().slice(0, 8)}`,
      title: body.title!.trim(),
      category: body.category || "SETTLEMENT_LETTER",
      clientName: body.clientName!.trim(),
      fileName:
        body.fileName?.trim() ||
        `${body.title!.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`,
      mimeType: "text/plain",
      sizeBytes: Buffer.byteLength(content, "utf8"),
      contentPreviewText: content,
      uploadedBy: auth.user.name,
      uploadedAt: new Date().toISOString(),
    };
    db.documents.unshift(record);
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "DOCUMENT_CREATED",
      resource: "document",
      resourceId: record.id,
      details: `Created document "${record.title}" for ${record.clientName}.`,
      status: "SUCCESS",
    });
    return record;
  });

  return NextResponse.json({ document: doc }, { status: 201 });
}
