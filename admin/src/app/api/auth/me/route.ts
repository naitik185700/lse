import { NextResponse } from "next/server";
import { requireApiAuth, sanitizeUserForClient } from "@/lib/auth";
import { ROLE_PERMISSIONS } from "@/lib/rbac";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "dashboard:view");
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    user: sanitizeUserForClient(auth.user),
    permissions: ROLE_PERMISSIONS[auth.user.role] || [],
  });
}
