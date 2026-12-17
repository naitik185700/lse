"use client";

import React, { useState, useEffect } from "react";
import { RefreshCw, Webhook, Loader2 } from "lucide-react";
import type { ZohoSyncStatus } from "@shared/types/domain";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

export default function ZohoSyncPage() {
  const toast = useToast();
  const [zoho, setZoho] = useState<ZohoSyncStatus | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/crm/zoho");
      const data = await res.json();
      if (active && res.ok) setZoho(data.zohoSync);
    })();
    return () => {
      active = false;
    };
  }, []);

  const triggerSync = async (mode: "INCREMENTAL_SYNC" | "FULL_SYNC") => {
    setRunning(true);
    try {
      const res = await fetch("/api/crm/zoho", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (res.ok) {
        setZoho(data.zohoSync);
        toast.info(`${mode.replace(/_/g, " ")} completed.`);
      }
    } finally {
      setRunning(false);
    }
  };

  if (!zoho) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        <span>Loading Zoho sync monitor...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Zoho & External Form Sync Monitor
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Webhook ingestion & sync telemetry. Background polling is gated by ENABLE_ZOHO_POLLER.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={running}
            onClick={() => triggerSync("INCREMENTAL_SYNC")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} />
            <span>Incremental Sync</span>
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => triggerSync("FULL_SYNC")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} />
            <span>Full Sync</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Webhook className="w-4 h-4 text-emerald-600" />
            <span>Signed Webhook Endpoint</span>
          </p>
          <code className="block mt-2 text-xs font-mono bg-slate-100 px-2.5 py-1.5 rounded">
            POST {zoho.webhookEndpoint}
          </code>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Background Poller (ENABLE_ZOHO_POLLER)</p>
          <p className="text-lg font-bold text-slate-900 mt-1.5">
            {zoho.pollerEnabled ? "ENABLED" : "DISABLED (Webhook-Only Mode)"}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Total Ingested Leads</p>
          <p className="text-lg font-bold text-emerald-700 mt-1.5">{zoho.totalIngested}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Sync & Webhook Logs</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {zoho.logs.map((log) => (
            <div key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-4 text-xs">
              <div>
                <p className="font-semibold text-slate-900">
                  {log.mode} — {log.message}
                </p>
                <p className="text-slate-500 mt-0.5">
                  Processed: {log.recordsProcessed} • New: {log.newLeads} • Duplicates:{" "}
                  {log.duplicatesLogged} • {new Date(log.timestamp).toLocaleString()}
                </p>
              </div>
              <StatusBadge value={log.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
