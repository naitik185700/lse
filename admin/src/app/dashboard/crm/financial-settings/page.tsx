"use client";

import React, { useState, useEffect } from "react";
import { Save, Loader2 } from "lucide-react";
import type { FinancialSettings } from "@shared/types/domain";
import { useToast } from "@/components/ui/ToastProvider";

export default function FinancialSettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState<FinancialSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/crm/financial-settings");
      const data = await res.json();
      if (res.ok) setSettings(data.settings);
    })();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/crm/financial-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setSettings(data.settings);
      toast.success("Financial settings updated.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        <span>Loading financial settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Financial & Billing Settings
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Restricted to SUPER_ADMIN / CEO / ADMIN. Controls GST, default fee structures, and PDF receipt headers.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fs-reg" className="block text-xs font-semibold text-slate-700 mb-1">
              Default Registration Fee (₹)
            </label>
            <input
              id="fs-reg"
              type="number"
              value={settings.defaultRegistrationFee}
              onChange={(e) =>
                setSettings({ ...settings, defaultRegistrationFee: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="fs-ret" className="block text-xs font-semibold text-slate-700 mb-1">
              Default Retainer Fee (₹)
            </label>
            <input
              id="fs-ret"
              type="number"
              value={settings.defaultRetainerFee}
              onChange={(e) =>
                setSettings({ ...settings, defaultRetainerFee: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="fs-succ" className="block text-xs font-semibold text-slate-700 mb-1">
              Success Fee on Savings (%)
            </label>
            <input
              id="fs-succ"
              type="number"
              value={settings.defaultSuccessFeePercent}
              onChange={(e) =>
                setSettings({ ...settings, defaultSuccessFeePercent: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="fs-gst" className="block text-xs font-semibold text-slate-700 mb-1">
              GST Rate (%)
            </label>
            <input
              id="fs-gst"
              type="number"
              value={settings.gstPercent}
              onChange={(e) => setSettings({ ...settings, gstPercent: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="fs-waiver" className="block text-xs font-semibold text-slate-700 mb-1">
              Baseline Waiver Ratio (0.1 - 0.85)
            </label>
            <input
              id="fs-waiver"
              type="number"
              step="0.05"
              min="0.1"
              max="0.85"
              value={settings.baselineSettlementWaiverRate}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  baselineSettlementWaiverRate: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="fs-prefix" className="block text-xs font-semibold text-slate-700 mb-1">
              Receipt Prefix
            </label>
            <input
              id="fs-prefix"
              value={settings.invoicePrefix}
              onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="fs-entity" className="block text-xs font-semibold text-slate-700 mb-1">
              Legal Entity Name
            </label>
            <input
              id="fs-entity"
              value={settings.legalEntityName}
              onChange={(e) => setSettings({ ...settings, legalEntityName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="fs-gstin" className="block text-xs font-semibold text-slate-700 mb-1">
              GSTIN
            </label>
            <input
              id="fs-gstin"
              value={settings.gstin}
              onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Financial Settings"}</span>
        </button>
      </form>
    </div>
  );
}
