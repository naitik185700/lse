import React from "react";

const VARIANT_CLASSES: Record<string, string> = {
  NEW: "bg-sky-50 text-sky-700 border-sky-200",
  CONTACTED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  QUALIFIED: "bg-amber-50 text-amber-700 border-amber-200",
  ONBOARDED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  SETTLED: "bg-teal-50 text-teal-700 border-teal-200",
  CLOSED: "bg-slate-100 text-slate-700 border-slate-200",
  LOST: "bg-rose-50 text-rose-700 border-rose-200",
  PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CRITICAL: "bg-rose-100 text-rose-800 border-rose-300",
  HIGH: "bg-orange-50 text-orange-700 border-orange-200",
  URGENT: "bg-rose-50 text-rose-700 border-rose-200",
  PUBLISHED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  APPROVED: "bg-teal-50 text-teal-700 border-teal-200",
  LEGAL_REVIEW: "bg-purple-50 text-purple-700 border-purple-200",
  SEO_REVIEW: "bg-sky-50 text-sky-700 border-sky-200",
  DRAFT: "bg-slate-100 text-slate-600 border-slate-200",
  COMPLIANT: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ACTION_REQUIRED: "bg-rose-50 text-rose-700 border-rose-200",
  SUCCESS: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DENIED: "bg-rose-50 text-rose-700 border-rose-200",
  ERROR: "bg-rose-50 text-rose-700 border-rose-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ACTIVE_INTERVENTION: "bg-rose-50 text-rose-700 border-rose-200",
  ESCALATED_RBI: "bg-amber-50 text-amber-800 border-amber-300",
};

export default function StatusBadge({ value }: { value: string }) {
  const cls = VARIANT_CLASSES[value] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cls}`}
    >
      {value.replace(/_/g, " ")}
    </span>
  );
}
