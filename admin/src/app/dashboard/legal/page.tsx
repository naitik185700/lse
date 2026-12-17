"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { ComplianceRecord } from "@shared/types/domain";

export default function LegalCompliancePage() {
  return (
    <CrmResourceWorkspace<ComplianceRecord>
      title="Regulatory & Legal Compliance Controls"
      subtitle="Audit RBI Fair Practices Code adherence, Bar Council standards, and DPDP data protection controls."
      endpoint="/api/admin/compliance"
      entityLabel="Compliance Control"
      statusFilterField="status"
      statusFilterOptions={["COMPLIANT", "ACTION_REQUIRED", "UNDER_REVIEW"]}
      columns={[
        { key: "framework", label: "Framework", isBadge: true },
        { key: "controlTitle", label: "Control Description" },
        { key: "ownerRole", label: "Owner Role" },
        { key: "nextReviewDue", label: "Next Review" },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        {
          name: "framework",
          label: "Regulatory Framework",
          type: "select",
          options: ["RBI_FAIR_PRACTICES", "BAR_COUNCIL_ETHICS", "DPDP_ACT", "CONSUMER_PROTECTION"],
        },
        { name: "controlTitle", label: "Control Title", type: "text", required: true },
        { name: "ownerRole", label: "Owner Role", type: "text", required: true },
        { name: "lastReviewedAt", label: "Last Reviewed", type: "date" },
        { name: "nextReviewDue", label: "Next Review Due", type: "date" },
        { name: "status", label: "Status", type: "select", options: ["COMPLIANT", "ACTION_REQUIRED", "UNDER_REVIEW"] },
        { name: "notes", label: "Audit Notes", type: "textarea" },
      ]}
      defaultValues={{
        framework: "RBI_FAIR_PRACTICES",
        controlTitle: "",
        ownerRole: "COMPLIANCE_MANAGER",
        status: "COMPLIANT",
        lastReviewedAt: new Date().toISOString().slice(0, 10),
        nextReviewDue: "",
        notes: "",
      }}
    />
  );
}
