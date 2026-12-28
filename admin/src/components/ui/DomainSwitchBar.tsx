"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useAdminDomain } from "@/components/providers/AdminDomainProvider";

export default function DomainSwitchBar({ compact = false }: { compact?: boolean }) {
  const { domain, setDomain } = useAdminDomain();

  return (
    <div
      role="group"
      aria-label="Target website domain switcher"
      className={`inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 ${
        compact ? "text-[11px]" : "text-xs"
      }`}
    >
      <span className="hidden sm:inline-flex items-center gap-1 pl-2 pr-1 font-semibold text-slate-500">
        <Globe className="w-3.5 h-3.5 text-slate-400" />
        {!compact && <span>Site:</span>}
      </span>
      <button
        type="button"
        onClick={() => setDomain("in")}
        className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
          domain === "in"
            ? "bg-emerald-700 text-white shadow-xs"
            : "text-slate-600 hover:bg-white hover:text-slate-900"
        }`}
      >
        {compact ? ".IN" : "loansettlementexpert.in"}
      </button>
      <button
        type="button"
        onClick={() => setDomain("com")}
        className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
          domain === "com"
            ? "bg-indigo-700 text-white shadow-xs"
            : "text-slate-600 hover:bg-white hover:text-slate-900"
        }`}
      >
        {compact ? ".COM" : "loansettlementexpert.com"}
      </button>
    </div>
  );
}
