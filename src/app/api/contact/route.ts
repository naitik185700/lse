import { handleLeadSubmission } from "@/lib/leads/submitLead";

export async function POST(request: Request) {
  return handleLeadSubmission(request, { defaultSource: "WEBSITE_FORM" });
}
