import React from "react";
import AdminShell from "@/components/layout/AdminShell";
import { AdminDomainProvider } from "@/components/providers/AdminDomainProvider";
import { requireServerAuth } from "@/lib/auth";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { getPublicDisplayUrls } from "@/lib/secrets";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireServerAuth("dashboard:view");
  const permissions = ROLE_PERMISSIONS[user.role] || [];
  const publicUrls = getPublicDisplayUrls();

  return (
    <AdminDomainProvider>
      <AdminShell
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        }}
        permissions={permissions}
        publicSiteUrl={publicUrls.in}
        publicComSiteUrl={publicUrls.com}
      >
        {children}
      </AdminShell>
    </AdminDomainProvider>
  );
}
