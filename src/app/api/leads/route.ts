import { NextResponse } from "next/server";
import { buildLeadCorsHeaders, handleLeadSubmission } from "@/lib/leads/submitLead";

export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: buildLeadCorsHeaders(request),
  });
}

export async function POST(request: Request) {
  return handleLeadSubmission(request, {
    defaultSource: "CAMPAIGN",
    cors: true,
  });
}
