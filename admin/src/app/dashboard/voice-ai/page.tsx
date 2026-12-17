"use client";

import React, { useState, useEffect } from "react";
import { Save, PhoneCall, Loader2 } from "lucide-react";
import type { VoiceAiCallLog, VoiceAiConfig } from "@shared/types/domain";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

export default function VoiceAiDeskPage() {
  const toast = useToast();
  const [config, setConfig] = useState<VoiceAiConfig | null>(null);
  const [logs, setLogs] = useState<VoiceAiCallLog[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/voice-ai");
      const data = await res.json();
      if (active && res.ok) {
        setConfig(data.config);
        setLogs(data.logs || []);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/voice-ai", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) toast.success("Voice AI configuration saved.");
    } finally {
      setSaving(false);
    }
  };

  if (!config) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Voice AI Configuration & Handover Logs
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Configure RBI-hours call window guardrails, automated harassment escalation, and human handovers.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="vai-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Voice Assistant Name
            </label>
            <input
              id="vai-name"
              value={config.assistantName}
              onChange={(e) => setConfig({ ...config, assistantName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="vai-start" className="block text-xs font-semibold text-slate-700 mb-1">
              Allowed Start Hour (IST)
            </label>
            <input
              id="vai-start"
              type="number"
              min={8}
              max={18}
              value={config.allowedStartHourIst}
              onChange={(e) => setConfig({ ...config, allowedStartHourIst: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="vai-end" className="block text-xs font-semibold text-slate-700 mb-1">
              Allowed End Hour (IST)
            </label>
            <input
              id="vai-end"
              type="number"
              min={9}
              max={19}
              value={config.allowedEndHourIst}
              onChange={(e) => setConfig({ ...config, allowedEndHourIst: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="vai-phone" className="block text-xs font-semibold text-slate-700 mb-1">
              Human Handover Helpline
            </label>
            <input
              id="vai-phone"
              value={config.handoverPhone}
              onChange={(e) => setConfig({ ...config, handoverPhone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-6 pt-5">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              />
              <span>Voice AI Active</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={config.autoEscalateHarassment}
                onChange={(e) => setConfig({ ...config, autoEscalateHarassment: e.target.checked })}
              />
              <span>Auto-Escalate Harassment</span>
            </label>
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="vai-prompt" className="block text-xs font-semibold text-slate-700 mb-1">
              Compliance Guardrail Summary
            </label>
            <textarea
              id="vai-prompt"
              rows={2}
              value={config.systemPromptSummary}
              onChange={(e) => setConfig({ ...config, systemPromptSummary: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Voice AI Settings"}</span>
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">Recent AI Call Handover Logs</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {logs.map((log) => (
            <div key={log.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-bold text-slate-900">
                  {log.callerName} ({log.callerPhone}) • {log.durationSec}s
                </p>
                <p className="text-slate-600 mt-0.5">{log.transcriptSummary}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Handed over to: {log.assignedAgent || "Queue"} • {new Date(log.createdAt).toLocaleString()}
                </p>
              </div>
              <StatusBadge value={log.intentDetected} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
