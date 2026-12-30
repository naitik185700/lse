"use client";

import React, { useEffect, useState } from "react";
import ZohoForm from "@/components/forms/ZohoForm";
import { formatINR } from "@shared/domain/settlement";
import { LP_CONFIG } from "./lpConfig";
import { LP_ESTIMATE_EVENT, type LpEstimateEventDetail } from "./LpSettlementCalculator";

interface LpZohoFormCardProps {
  zohoFormUrl?: string;
  initialQueryParams?: Record<string, string>;
}

export default function LpZohoFormCard({
  zohoFormUrl,
  initialQueryParams,
}: LpZohoFormCardProps) {
  const [selectedEstimate, setSelectedEstimate] = useState<LpEstimateEventDetail | null>(null);

  useEffect(() => {
    const onEstimateSelected = (evt: Event) => {
      const customEvt = evt as CustomEvent<LpEstimateEventDetail>;
      if (customEvt.detail) {
        setSelectedEstimate(customEvt.detail);
      }
    };
    window.addEventListener(LP_ESTIMATE_EVENT, onEstimateSelected);
    return () => window.removeEventListener(LP_ESTIMATE_EVENT, onEstimateSelected);
  }, []);

  return (
    <div id="lead-form" className="scroll-mt-28 space-y-2.5 w-full min-w-0">
      {selectedEstimate ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl bg-[#142B3B] border border-[#B69A6A]/50 px-3.5 py-2.5 text-xs text-slate-100 shadow-md leading-relaxed"
        >
          <span className="font-semibold text-[#B69A6A]">Estimator Benchmark:</span>{" "}
          {formatINR(selectedEstimate.totalDebt)} debt • {selectedEstimate.statusLabel} (Illustrative OTS{" "}
          <strong className="text-white">{formatINR(selectedEstimate.otsBenchmark)}</strong>)
        </div>
      ) : null}

      <ZohoForm
        kicker="Confidential Enquiry • Step 1 of 2"
        title="Request Free Case Review"
        subtitle=""
        noticeBanner={LP_CONFIG.formMandatoryNote}
        zohoFormUrl={zohoFormUrl}
        extraQueryParams={initialQueryParams}
        compact={true}
        className="shadow-2xl border-slate-200"
      />
    </div>
  );
}
