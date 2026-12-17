import React from "react";
import AdminShell from "@/components/layout/AdminShell";
import { requireServerAuth } from "@/lib/auth";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { getPublicSiteUrl } from "@/lib/secrets";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireServerAuth("dashboard:view");
  const permissions = ROLE_PERMISSIONS[user.role] || [];

  return (
    <AdminShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      }}
      permissions={permissions}
      publicSiteUrl={getPublicSiteUrl()}
    >
      {children}
    </AdminShell>
  );
}
