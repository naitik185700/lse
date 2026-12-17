"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { LegalReply } from "@shared/types/domain";

export default function LegalRepliesPage() {
  return (
    <CrmResourceWorkspace<LegalReply>
      title="Legal Replies Drafting Desk"
      subtitle="Draft, review, and dispatch advocate replies to bank demand notices and arbitration invocations."
      endpoint="/api/crm/replies"
      entityLabel="Legal Reply"
      statusFilterField="status"
      statusFilterOptions={["DRAFT", "APPROVED", "DISPATCHED"]}
      columns={[
        { key: "clientName", label: "Client" },
        { key: "lenderName", label: "Lender" },
        { key: "subject", label: "Subject" },
        { key: "draftedBy", label: "Drafted By" },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "clientName", label: "Client Name", type: "text", required: true },
        { name: "lenderName", label: "Lender Name", type: "text", required: true },
        { name: "noticeId", label: "Related Notice ID", type: "text" },
        { name: "draftedBy", label: "Drafted By", type: "text", required: true },
        { name: "subject", label: "Reply Subject", type: "text", required: true },
        { name: "status", label: "Workflow Status", type: "select", options: ["DRAFT", "APPROVED", "DISPATCHED"] },
        { name: "bodyText", label: "Reply Body", type: "textarea", required: true },
      ]}
      defaultValues={{
        noticeId: "",
        clientName: "",
        lenderName: "",
        draftedBy: "Adv. Rajesh Verma",
        subject: "",
        bodyText: "",
        status: "DRAFT",
      }}
    />
  );
}
