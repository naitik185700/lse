"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { IntimationLetter } from "@shared/types/domain";

export default function IntimationLettersPage() {
  return (
    <CrmResourceWorkspace<IntimationLetter>
      title="Lender Intimation Letters"
      subtitle="Track formal legal representation intimations, cease-harassment notices, and OTS proposals sent to banks."
      endpoint="/api/crm/intimation-letters"
      entityLabel="Intimation Letter"
      statusFilterField="acknowledgementStatus"
      statusFilterOptions={["SENT", "ACKNOWLEDGED", "ESCALATED"]}
      columns={[
        { key: "clientName", label: "Client" },
        { key: "lenderName", label: "Lender / Nodal Desk" },
        { key: "letterType", label: "Letter Type", isBadge: true },
        { key: "deliveryMode", label: "Delivery" },
        { key: "acknowledgementStatus", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "clientName", label: "Client Name", type: "text", required: true },
        { name: "lenderName", label: "Lender / Nodal Desk", type: "text", required: true },
        { name: "recipientEmailOrAddress", label: "Recipient Email or Postal Address", type: "text", required: true },
        {
          name: "letterType",
          label: "Letter Type",
          type: "select",
          options: ["REPRESENTATION_INTIMATION", "CEASE_HARASSMENT_NOTICE", "OTS_PROPOSAL"],
        },
        { name: "deliveryMode", label: "Delivery Mode", type: "select", options: ["EMAIL", "REGISTERED_POST", "BOTH"] },
        {
          name: "acknowledgementStatus",
          label: "Acknowledgement Status",
          type: "select",
          options: ["SENT", "ACKNOWLEDGED", "ESCALATED"],
        },
      ]}
      defaultValues={{
        clientId: "",
        clientName: "",
        lenderName: "",
        recipientEmailOrAddress: "",
        letterType: "REPRESENTATION_INTIMATION",
        sentAt: new Date().toISOString(),
        deliveryMode: "EMAIL",
        acknowledgementStatus: "SENT",
      }}
    />
  );
}
