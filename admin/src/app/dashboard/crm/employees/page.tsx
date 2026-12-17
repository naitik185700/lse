"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { EmployeeStaffProfile } from "@shared/types/domain";

const ROLE_OPTS = [
  "SALES_MANAGER",
  "SALES_EXECUTIVE",
  "TELECALLER",
  "LEGAL_ADVISOR",
  "ANTI_HARASSMENT_SUPPORT",
  "OPERATIONS_MANAGER",
  "COMPLIANCE_MANAGER",
  "SEO_MANAGER",
  "CONTENT_MANAGER",
];

export default function EmployeesPage() {
  return (
    <CrmResourceWorkspace<EmployeeStaffProfile>
      title="Employees, Quotas & Lead Capacity"
      subtitle="Manage sales executives, telecallers, legal advisors, daily lead quotas, and active workload."
      endpoint="/api/crm/employees"
      entityLabel="Employee"
      columns={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "role", label: "Role", isBadge: true },
        { key: "department", label: "Department" },
        { key: "dailyLeadQuota", label: "Daily Quota" },
        { key: "activeAssignedLeads", label: "Active Leads" },
        { key: "conversionsCount", label: "Conversions" },
        {
          key: "active",
          label: "Status",
          render: (item) => (
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                item.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
              }`}
            >
              {item.active ? "ACTIVE" : "INACTIVE"}
            </span>
          ),
        },
      ]}
      fields={[
        { name: "name", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Work Email", type: "text", required: true },
        { name: "role", label: "CRM Role", type: "select", options: ROLE_OPTS },
        { name: "department", label: "Department", type: "text", required: true },
        { name: "dailyLeadQuota", label: "Daily Lead Quota", type: "number", required: true },
        { name: "callsLogged", label: "Calls Logged", type: "number" },
        { name: "conversionsCount", label: "Conversions", type: "number" },
        { name: "active", label: "Active for Lead Assignment", type: "checkbox" },
      ]}
      defaultValues={{
        name: "",
        email: "",
        role: "SALES_EXECUTIVE",
        department: "Sales & Onboarding",
        dailyLeadQuota: 20,
        activeAssignedLeads: 0,
        callsLogged: 0,
        conversionsCount: 0,
        active: true,
      }}
    />
  );
}
