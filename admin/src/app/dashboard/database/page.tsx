"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Database, Download, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface DbStatus {
  health: {
    status: string;
    engine: string;
    storePath: string;
    sizeBytes: number;
    lastModified: string;
    version: number;
  };
  counts: Record<string, number>;
}

export default function DatabaseHealthPage() {
  const toast = useToast();
  const [data, setData] = useState<DbStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/database");
    const json = await res.json();
    if (res.ok) setData(json);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/database");
      const json = await res.json();
      if (active) {
        if (res.ok) setData(json);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCheck = async () => {
    const res = await fetch("/api/admin/database", { method: "POST" });
    if (res.ok) {
      toast.success("Atomic store lock & integrity check passed.");
      await load();
    }
  };

  if (loading || !data) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Database Health & Snapshot Export
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Restricted to SUPER_ADMIN. Shared store metrics, cross-process locking status, and sanitized backup export.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCheck}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Run Integrity Check</span>
          </button>
          <a
            href="/api/admin/database?export=json"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>Export Safe Snapshot (JSON)</span>
          </a>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
          <Database className="w-4 h-4 text-emerald-600" />
          <span>Store Engine: {data.health.engine}</span>
        </div>
        <p><strong>Status:</strong> {data.health.status}</p>
        <p><strong>Store Path:</strong> <code className="bg-slate-100 px-1.5 py-0.5 rounded">{data.health.storePath}</code></p>
        <p><strong>Size:</strong> {(data.health.sizeBytes / 1024).toFixed(1)} KB</p>
        <p><strong>Last Modified:</strong> {data.health.lastModified ? new Date(data.health.lastModified).toLocaleString() : "Initialized"}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {Object.entries(data.counts).map(([key, count]) => (
          <div key={key} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <p className="text-[11px] uppercase text-slate-500 font-semibold">{key}</p>
            <p className="text-xl font-extrabold text-slate-900 mt-1">{count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
