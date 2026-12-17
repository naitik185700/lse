import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import { requireApiAuth } from "@/lib/auth";
import { createSignedDocumentParams } from "@/lib/signedDocs";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(request, "documents:read");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = await readDatabase();
  const doc = db.documents.find((d) => d.id === id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const signed = createSignedDocumentParams(doc.id, 300);

  await mutateDatabase((store) => {
    appendAuditLog(store, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "DOCUMENT_SIGNED_URL_ISSUED",
      resource: "document",
      resourceId: doc.id,
      details: `Issued 5-minute HMAC signed download link for ${doc.fileName}.`,
      status: "SUCCESS",
    });
  });

  return NextResponse.json({
    signedUrl: signed.url,
    expiresAt: new Date(signed.exp * 1000).toISOString(),
  });
}
