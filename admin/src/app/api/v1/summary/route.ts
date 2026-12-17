import { NextResponse } from "next/server";
import { readDatabase } from "@shared/db/store";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "dashboard:view");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({
    service: "loan-settle-admin",
    apiVersion: "v1",
    totals: {
      leads: db.leads.length,
      clients: db.clients.length,
      activeLegalCases: db.legalCases.filter((c) => c.status !== "DISPOSED").length,
      harassmentCases: db.harassmentCases.length,
      publishedBlogs: db.cms.blogs.filter((b) => !b.status || b.status === "PUBLISHED").length,
    },
    timestamp: new Date().toISOString(),
  });
}
