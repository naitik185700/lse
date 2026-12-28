import React from "react";
import type { SiteDomain } from "@shared/types/domain";

export default function DomainBadge({ domain }: { domain?: SiteDomain }) {
  const normalized: SiteDomain = domain === "com" ? "com" : "in";
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide border ${
        normalized === "com"
          ? "bg-indigo-50 text-indigo-700 border-indigo-200"
          : "bg-emerald-50 text-emerald-700 border-emerald-200"
      }`}
    >
      .{normalized.toUpperCase()}
    </span>
  );
}
