"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { ClientAgreement } from "@shared/types/domain";

export default function AgreementsPage() {
  return (
    <CrmResourceWorkspace<ClientAgreement>
      title="Client Engagement Agreements"
      subtitle="Manage debt settlement mandates, legal representation POAs, and retainer/success fee terms."
      endpoint="/api/crm/agreements"
      entityLabel="Agreement"
      statusFilterField="status"
      statusFilterOptions={["DRAFT", "SENT", "SIGNED", "EXPIRED"]}
      columns={[
        { key: "clientName", label: "Client" },
        { key: "agreementType", label: "Agreement Type", isBadge: true },
        { key: "retainerFee", label: "Retainer (₹)" },
        { key: "successFeePercent", label: "Success Fee (%)" },
        { key: "signedDate", label: "Signed Date" },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "clientName", label: "Client Name", type: "text", required: true },
        {
          name: "agreementType",
          label: "Agreement Type",
          type: "select",
          options: ["DEBT_SETTLEMENT_MANDATE", "LEGAL_REPRESENTATION_POA", "FEE_ENGAGEMENT"],
        },
        { name: "retainerFee", label: "Retainer Fee (₹)", type: "number", required: true },
        { name: "successFeePercent", label: "Success Fee (%)", type: "number", required: true },
        { name: "signedDate", label: "Signed Date", type: "date" },
        { name: "status", label: "Status", type: "select", options: ["DRAFT", "SENT", "SIGNED", "EXPIRED"] },
      ]}
      defaultValues={{
        clientId: "",
        clientName: "",
        agreementType: "DEBT_SETTLEMENT_MANDATE",
        retainerFee: 15000,
        successFeePercent: 10,
        signedDate: new Date().toISOString().slice(0, 10),
        status: "DRAFT",
      }}
    />
  );
}
