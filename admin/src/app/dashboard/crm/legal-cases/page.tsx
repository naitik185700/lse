"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { LegalCase } from "@shared/types/domain";

export default function LegalCasesPage() {
  return (
    <CrmResourceWorkspace<LegalCase>
      title="Legal Cases & Litigation Tracker"
      subtitle="Monitor arbitration tribunals, Section 138 NI Act proceedings, SARFAESI actions, and advocate hearings."
      endpoint="/api/crm/legal-cases"
      entityLabel="Legal Case"
      statusFilterField="status"
      statusFilterOptions={["OPEN", "REPLY_FILED", "HEARING", "SETTLED", "DISPOSED"]}
      columns={[
        { key: "caseNumber", label: "Case #" },
        { key: "clientName", label: "Client" },
        { key: "lenderName", label: "Lender" },
        { key: "caseType", label: "Type", isBadge: true },
        { key: "nextHearingDate", label: "Next Hearing" },
        { key: "assignedAdvocate", label: "Advocate" },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "caseNumber", label: "Case / Arbitration Number", type: "text", required: true },
        { name: "clientName", label: "Client Name", type: "text", required: true },
        { name: "lenderName", label: "Lender / Bank", type: "text", required: true },
        {
          name: "caseType",
          label: "Case Type",
          type: "select",
          options: [
            "ARBITRATION",
            "SECTION_138_NI_ACT",
            "SARFAESI",
            "CIVIL_SUIT",
            "LOK_ADALAT",
            "CONSUMER_FORUM",
          ],
        },
        { name: "forumOrCourt", label: "Forum / Court / Tribunal", type: "text", required: true },
        { name: "assignedAdvocate", label: "Assigned Advocate", type: "text", required: true },
        { name: "nextHearingDate", label: "Next Hearing Date", type: "date" },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: ["OPEN", "REPLY_FILED", "HEARING", "SETTLED", "DISPOSED"],
        },
        { name: "summary", label: "Case Summary & Strategy", type: "textarea" },
      ]}
      defaultValues={{
        caseNumber: "",
        clientId: "",
        clientName: "",
        lenderName: "",
        caseType: "ARBITRATION",
        forumOrCourt: "",
        assignedAdvocate: "Adv. Rajesh Verma",
        nextHearingDate: "",
        status: "OPEN",
        summary: "",
      }}
    />
  );
}
