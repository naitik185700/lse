"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { FollowUpTask } from "@shared/types/domain";

export default function FollowUpsPage() {
  return (
    <CrmResourceWorkspace<FollowUpTask>
      title="Scheduled Follow-Ups & Call Logs"
      subtitle="Coordinate callbacks, video legal consultations, and WhatsApp follow-ups across leads and clients."
      endpoint="/api/crm/follow-ups"
      entityLabel="Follow-Up"
      statusFilterField="status"
      statusFilterOptions={["PENDING", "COMPLETED", "MISSED", "RESCHEDULED"]}
      columns={[
        { key: "contactName", label: "Contact" },
        { key: "phone", label: "Phone" },
        { key: "channel", label: "Channel", isBadge: true },
        { key: "assignedTo", label: "Assigned Staff" },
        { key: "purpose", label: "Purpose" },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "contactName", label: "Contact Name", type: "text", required: true },
        { name: "phone", label: "Phone Number", type: "text", required: true },
        { name: "assignedTo", label: "Assigned Staff", type: "text", required: true },
        { name: "scheduledAt", label: "Scheduled Time", type: "datetime-local", required: true },
        {
          name: "channel",
          label: "Channel",
          type: "select",
          options: ["PHONE_CALL", "WHATSAPP", "VIDEO_CONSULT", "EMAIL"],
        },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: ["PENDING", "COMPLETED", "MISSED", "RESCHEDULED"],
        },
        { name: "purpose", label: "Agenda / Purpose", type: "textarea", required: true },
        { name: "outcomeNote", label: "Outcome Note", type: "textarea" },
      ]}
      defaultValues={{
        leadOrClientId: "",
        contactName: "",
        phone: "",
        assignedTo: "Ananya Kapoor",
        scheduledAt: new Date().toISOString().slice(0, 16),
        channel: "PHONE_CALL",
        purpose: "",
        status: "PENDING",
      }}
    />
  );
}
