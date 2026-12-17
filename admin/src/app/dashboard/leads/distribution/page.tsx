"use client";

import React, { useState, useEffect, useCallback } from "react";
import { GitBranch, Play, Save, Loader2 } from "lucide-react";
import type { EmployeeStaffProfile, LeadDistributionConfig, RoleName } from "@shared/types/domain";
import { useToast } from "@/components/ui/ToastProvider";

const ELIGIBLE_OPTIONS: RoleName[] = [
  "SALES_MANAGER",
  "SALES_EXECUTIVE",
  "TELECALLER",
  "LEGAL_ADVISOR",
  "ANTI_HARASSMENT_SUPPORT",
];

export default function LeadDistributionPage() {
  const toast = useToast();
  const [config, setConfig] = useState<LeadDistributionConfig | null>(null);
  const [employees, setEmployees] = useState<EmployeeStaffProfile[]>([]);
  const [unassignedCount, setUnassignedCount] = useState(0);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/leads/distribution");
    const data = await res.json();
    if (res.ok) {
      setConfig(data.config);
      setEmployees(data.employees || []);
      setUnassignedCount(data.unassignedCount || 0);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/leads/distribution");
      const data = await res.json();
      if (active && res.ok) {
        setConfig(data.config);
        setEmployees(data.employees || []);
        setUnassignedCount(data.unassignedCount || 0);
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
      const res = await fetch("/api/admin/leads/distribution", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setConfig(data.config);
      toast.success("Lead distribution rules saved.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save rules");
    } finally {
      setSaving(false);
    }
  };

  const handleDistributeNow = async () => {
    const res = await fetch("/api/admin/leads/distribution", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      toast.success(`Distributed ${data.assignedCount || 0} unassigned lead(s).`);
      await load();
    } else {
      toast.error(data.error || "Distribution failed");
    }
  };

  if (!config) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        <span>Loading distribution configuration...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Automated Lead Distribution
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure round-robin or workload-balanced assignment across sales & telecaller quotas.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDistributeNow}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold shadow-sm cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>Distribute {unassignedCount} Unassigned Lead(s)</span>
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="dist-mode" className="block text-xs font-semibold text-slate-700 mb-1">
              Distribution Strategy
            </label>
            <select
              id="dist-mode"
              value={config.mode}
              onChange={(e) =>
                setConfig({
                  ...config,
                  mode: e.target.value as LeadDistributionConfig["mode"],
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="ROUND_ROBIN">Round-Robin Rotation</option>
              <option value="WORKLOAD_BALANCED">Workload Balanced (Lowest Active Leads)</option>
              <option value="MANUAL">Manual Assignment Only</option>
            </select>
          </div>

          <div>
            <label htmlFor="dist-cap" className="block text-xs font-semibold text-slate-700 mb-1">
              Max Active Leads Per Agent
            </label>
            <input
              id="dist-cap"
              type="number"
              min={1}
              max={500}
              value={config.maxActiveLeadsPerAgent}
              onChange={(e) =>
                setConfig({ ...config, maxActiveLeadsPerAgent: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={config.autoAssignOnCapture}
            onChange={(e) =>
              setConfig({ ...config, autoAssignOnCapture: e.target.checked })
            }
            className="rounded border-slate-300 text-emerald-700"
          />
          <span>Automatically assign new leads captured from website forms & webhooks</span>
        </label>

        <div>
          <p className="text-xs font-semibold text-slate-700 mb-2">Eligible Roles for Auto-Assignment</p>
          <div className="flex flex-wrap gap-2">
            {ELIGIBLE_OPTIONS.map((role) => {
              const checked = config.eligibleRoles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    const next = checked
                      ? config.eligibleRoles.filter((r) => r !== role)
                      : [...config.eligibleRoles, role];
                    setConfig({ ...config, eligibleRoles: next });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    checked
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {role.replace(/_/g, " ")}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>{saving ? "Saving..." : "Save Distribution Settings"}</span>
          </button>
        </div>
      </form>

      {/* Current Agent Quotas */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <GitBranch className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">Active Agent Capacity & Load</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Agent</th>
                <th className="py-2">Role</th>
                <th className="py-2">Active Leads</th>
                <th className="py-2">Daily Quota</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td className="py-2.5 font-semibold text-slate-900">{emp.name}</td>
                  <td className="py-2.5 text-slate-500">{emp.role.replace(/_/g, " ")}</td>
                  <td className="py-2.5 font-semibold">{emp.activeAssignedLeads}</td>
                  <td className="py-2.5">{emp.dailyLeadQuota}</td>
                  <td className="py-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        emp.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {emp.active ? "ACTIVE" : "PAUSED"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
