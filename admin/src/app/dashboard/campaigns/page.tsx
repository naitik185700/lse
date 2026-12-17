"use client";

import React from "react";
import CrmResourceWorkspace from "@/components/crm/CrmResourceWorkspace";
import type { CampaignItem } from "@shared/types/domain";

export default function CampaignsPage() {
  return (
    <CrmResourceWorkspace<CampaignItem>
      title="Marketing & Acquisition Campaigns"
      subtitle="Monitor UTM attribution, Google/Meta ad budgets, CPL, and lead-to-client conversion ROI."
      endpoint="/api/admin/campaigns"
      entityLabel="Campaign"
      statusFilterField="status"
      statusFilterOptions={["ACTIVE", "PAUSED", "COMPLETED"]}
      columns={[
        { key: "name", label: "Campaign" },
        { key: "channel", label: "Channel", isBadge: true },
        { key: "utmCampaign", label: "UTM Tag" },
        { key: "spendInr", label: "Spend (₹)" },
        { key: "leadsCount", label: "Leads" },
        { key: "conversionsCount", label: "Conversions" },
        { key: "status", label: "Status", isBadge: true },
      ]}
      fields={[
        { name: "name", label: "Campaign Name", type: "text", required: true },
        {
          name: "channel",
          label: "Channel",
          type: "select",
          options: ["GOOGLE_ADS", "META_ADS", "ORGANIC_SEO", "WHATSAPP_DRIP", "YOUTUBE"],
        },
        { name: "utmCampaign", label: "UTM Campaign", type: "text", required: true },
        { name: "budgetInr", label: "Budget (₹)", type: "number", required: true },
        { name: "spendInr", label: "Spend (₹)", type: "number", required: true },
        { name: "leadsCount", label: "Leads", type: "number" },
        { name: "conversionsCount", label: "Conversions", type: "number" },
        { name: "startDate", label: "Start Date", type: "date" },
        { name: "status", label: "Status", type: "select", options: ["ACTIVE", "PAUSED", "COMPLETED"] },
      ]}
      defaultValues={{
        name: "",
        channel: "GOOGLE_ADS",
        utmCampaign: "",
        budgetInr: 100000,
        spendInr: 0,
        leadsCount: 0,
        conversionsCount: 0,
        status: "ACTIVE",
        startDate: new Date().toISOString().slice(0, 10),
      }}
    />
  );
}
