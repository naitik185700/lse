"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { BankNotice } from "@shared/types/domain";

export default function BankNoticesPage() {
  return (
    <CrmResourceWorkspace<BankNotice>
      title="Bank & NBFC Notices Intake"
      subtitle="Log loan recall notices, SARFAESI 13(2), arbitration invocations, and Section 138 demand notices."
      endpoint="/api/crm/notices"
      entityLabel="Bank Notice"
      statusFilterField="status"
      statusFilterOptions={["PENDING_REVIEW", "REPLY_DRAFTED", "REPLIED", "RESOLVED"]}
      columns={[
        { key: "clientName", label: "Client" },
        { key: "lenderName", label: "Lender" },
        { key: "noticeType", label: "Notice Type", isBadge: true },
        { key: "receivedDate", label: "Received" },
        { key: "responseDueDate", label: "Response Due" },
        { key: "severity", label: "Severity", isBadge: true },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "clientName", label: "Client Name", type: "text", required: true },
        { name: "lenderName", label: "Lender Name", type: "text", required: true },
        {
          name: "noticeType",
          label: "Notice Type",
          type: "select",
          options: [
            "DEMAND_NOTICE",
            "LOAN_RECALL",
            "ARBITRATION_INVOCATION",
            "SECTION_138",
            "SARFAESI_13_2",
            "CONCILIATION",
          ],
        },
        { name: "receivedDate", label: "Received Date", type: "date", required: true },
        { name: "responseDueDate", label: "Response Due Date", type: "date", required: true },
        { name: "severity", label: "Severity", type: "select", options: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
        {
          name: "status",
          label: "Review Status",
          type: "select",
          options: ["PENDING_REVIEW", "REPLY_DRAFTED", "REPLIED", "RESOLVED"],
        },
        { name: "notes", label: "Notice Notes", type: "textarea" },
      ]}
      defaultValues={{
        clientId: "",
        clientName: "",
        lenderName: "",
        noticeType: "DEMAND_NOTICE",
        receivedDate: new Date().toISOString().slice(0, 10),
        responseDueDate: "",
        severity: "HIGH",
        status: "PENDING_REVIEW",
        notes: "",
      }}
    />
  );
}
