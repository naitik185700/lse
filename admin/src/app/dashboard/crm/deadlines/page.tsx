"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { StatutoryDeadline } from "@shared/types/domain";

export default function StatutoryDeadlinesPage() {
  return (
    <CrmResourceWorkspace<StatutoryDeadline>
      title="Statutory & Legal Deadlines"
      subtitle="Track time-critical notice reply windows, tribunal filing dates, and OTS payment cutoffs."
      endpoint="/api/crm/deadlines"
      entityLabel="Deadline"
      statusFilterField="priority"
      statusFilterOptions={["NORMAL", "HIGH", "URGENT"]}
      columns={[
        { key: "title", label: "Task / Filing" },
        { key: "clientName", label: "Client" },
        { key: "relatedType", label: "Category", isBadge: true },
        { key: "dueDate", label: "Due Date" },
        { key: "priority", label: "Priority", isBadge: true },
        { key: "assignedTo", label: "Owner" },
        {
          key: "completed",
          label: "Completed",
          render: (item) => (
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                item.completed
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {item.completed ? "DONE" : "OPEN"}
            </span>
          ),
        },
      ]}
      fields={[
        { name: "title", label: "Deadline Title", type: "text", required: true },
        { name: "clientName", label: "Client Name", type: "text", required: true },
        {
          name: "relatedType",
          label: "Related Entity",
          type: "select",
          options: ["NOTICE", "LEGAL_CASE", "OMBUDSMAN", "SETTLEMENT_PAYMENT"],
        },
        { name: "dueDate", label: "Due Date", type: "date", required: true },
        { name: "priority", label: "Priority", type: "select", options: ["NORMAL", "HIGH", "URGENT"] },
        { name: "assignedTo", label: "Assigned To", type: "text", required: true },
        { name: "completed", label: "Mark as Completed", type: "checkbox" },
      ]}
      defaultValues={{
        title: "",
        relatedType: "NOTICE",
        relatedId: "",
        clientName: "",
        dueDate: new Date().toISOString().slice(0, 10),
        priority: "HIGH",
        completed: false,
        assignedTo: "Adv. Rajesh Verma",
      }}
    />
  );
}
