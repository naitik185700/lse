import { NextResponse } from "next/server";
import { readDatabase } from "@shared/db/store";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "audit:read");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const status = (searchParams.get("status") || "").trim();

  const db = await readDatabase();
  const logs = db.auditLogs.filter((entry) => {
    if (status && status !== "ALL" && entry.status !== status) return false;
    if (q) {
      const hay = `${entry.actorEmail} ${entry.action} ${entry.resource} ${entry.details}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({ logs: logs.slice(0, 250), total: logs.length });
}
