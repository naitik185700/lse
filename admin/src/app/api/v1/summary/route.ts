import { NextResponse } from "next/server";
import { getCmsForDomain, readDatabase } from "@shared/db/store";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "dashboard:view");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  const comCms = getCmsForDomain(db, "com");
  const publishedBlogsIn = db.cms.blogs.filter((b) => !b.status || b.status === "PUBLISHED").length;
  const publishedBlogsCom = comCms.blogs.filter((b) => !b.status || b.status === "PUBLISHED").length;
  return NextResponse.json({
    service: "loan-settle-admin",
    apiVersion: "v1",
    totals: {
      leads: db.leads.length,
      leadsIn: db.leads.filter((l) => (l.domain || "in") === "in").length,
      leadsCom: db.leads.filter((l) => l.domain === "com").length,
      clients: db.clients.length,
      activeLegalCases: db.legalCases.filter((c) => c.status !== "DISPOSED").length,
      harassmentCases: db.harassmentCases.length,
      publishedBlogs: publishedBlogsIn + publishedBlogsCom,
      publishedBlogsIn,
      publishedBlogsCom,
    },
    timestamp: new Date().toISOString(),
  });
}
