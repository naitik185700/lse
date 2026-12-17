import { NextResponse } from "next/server";
import { readDatabase } from "@shared/db/store";
import { verifySignedDocumentParams } from "@/lib/signedDocs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const exp = searchParams.get("exp");
  const sig = searchParams.get("sig");

  if (!verifySignedDocumentParams(id, exp, sig)) {
    return NextResponse.json(
      { error: "Invalid or expired signed document token." },
      { status: 403 }
    );
  }

  const db = await readDatabase();
  const doc = db.documents.find((d) => d.id === id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  return new NextResponse(doc.contentPreviewText, {
    status: 200,
    headers: {
      "Content-Type": `${doc.mimeType}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="${doc.fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
