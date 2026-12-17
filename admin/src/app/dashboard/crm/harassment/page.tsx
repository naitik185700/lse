"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { HarassmentCase } from "@shared/types/domain";

export default function HarassmentDeskPage() {
  return (
    <CrmResourceWorkspace<HarassmentCase>
      title="Anti-Harassment Escalation Desk"
      subtitle="Track recovery call blocking, cease-and-desist notices, RBI Ombudsman filings, and cyber complaints."
      endpoint="/api/crm/harassment"
      entityLabel="Escalation"
      statusFilterField="status"
      statusFilterOptions={["ACTIVE_INTERVENTION", "ESCALATED_RBI", "RESOLVED"]}
      columns={[
        { key: "clientName", label: "Client" },
        { key: "lenderOrAgency", label: "Lender / Agency" },
        { key: "incidentType", label: "Violation", isBadge: true },
        { key: "severity", label: "Severity", isBadge: true },
        {
          key: "actions",
          label: "Legal Actions",
          render: (item) => (
            <div className="flex flex-wrap gap-1 text-[10px]">
              {item.callBlockingEnabled && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Call Block
                </span>
              )}
              {item.ceaseDesistSent && (
                <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                  C&D Sent
                </span>
              )}
              {item.rbiOmbudsmanFiled && (
                <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                  RBI CMS
                </span>
              )}
              {item.cyberComplaintFiled && (
                <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                  Cyber Cell
                </span>
              )}
            </div>
          ),
        },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "clientName", label: "Client Name", type: "text", required: true },
        { name: "phone", label: "Client Phone", type: "text", required: true },
        { name: "lenderOrAgency", label: "Lender / Recovery Agency", type: "text", required: true },
        {
          name: "incidentType",
          label: "Violation Type",
          type: "select",
          options: [
            "ODD_HOURS_CALLS",
            "ABUSIVE_LANGUAGE",
            "THIRD_PARTY_CONTACT",
            "UNANNOUNCED_VISIT",
            "FAKE_POLICE_THREAT",
          ],
        },
        { name: "severity", label: "Severity", type: "select", options: ["MEDIUM", "HIGH", "CRITICAL"] },
        {
          name: "status",
          label: "Escalation Status",
          type: "select",
          options: ["ACTIVE_INTERVENTION", "ESCALATED_RBI", "RESOLVED"],
        },
        { name: "assignedSpecialist", label: "Assigned Specialist", type: "text", required: true },
        { name: "callBlockingEnabled", label: "Call Blocking & Legal Forwarding Enabled", type: "checkbox" },
        { name: "ceaseDesistSent", label: "Cease-and-Desist Legal Notice Dispatched", type: "checkbox" },
        { name: "rbiOmbudsmanFiled", label: "RBI CMS / Ombudsman Complaint Filed", type: "checkbox" },
        { name: "cyberComplaintFiled", label: "Cyber Crime Harassment Complaint Filed", type: "checkbox" },
        { name: "notes", label: "Incident Notes", type: "textarea" },
      ]}
      defaultValues={{
        clientId: "",
        clientName: "",
        phone: "",
        lenderOrAgency: "",
        incidentType: "THIRD_PARTY_CONTACT",
        severity: "HIGH",
        callBlockingEnabled: true,
        ceaseDesistSent: false,
        rbiOmbudsmanFiled: false,
        cyberComplaintFiled: false,
        status: "ACTIVE_INTERVENTION",
        assignedSpecialist: "Meera Nair",
        notes: "",
        reportedAt: new Date().toISOString(),
      }}
    />
  );
}
