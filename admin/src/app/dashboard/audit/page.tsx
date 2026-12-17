"use client";

import React, { useState, useEffect } from "react";
import { Search, Activity, Loader2 } from "lucide-react";
import type { AuditLogEntry } from "@shared/types/domain";
import StatusBadge from "@/components/ui/StatusBadge";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (status !== "ALL") params.set("status", status);
      const res = await fetch(`/api/admin/audit?${params.toString()}`);
      const data = await res.json();
      if (active) {
        if (res.ok) setLogs(data.logs || []);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [q, status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Immutable Audit Logs</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Chronological security, lead, CRM, and CMS mutation log across both public and admin portals.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by actor email, action, or resource..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="ALL">All Outcomes</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="DENIED">DENIED</option>
          <option value="ERROR">ERROR</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{entry.actorEmail}</p>
                      <p className="text-[10px] text-slate-400">{entry.actorRole}</p>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-800">
                      <span className="inline-flex items-center gap-1">
                        <Activity className="w-3 h-3 text-emerald-600" />
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{entry.details}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={entry.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
