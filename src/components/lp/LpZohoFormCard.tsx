"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ZohoForm from "@/components/forms/ZohoForm";
import { formatINR } from "@shared/domain/settlement";
import { LP_CONFIG, UTM_PARAM_KEYS } from "./lpConfig";
import { LP_ESTIMATE_EVENT, type LpEstimateEventDetail } from "./LpSettlementCalculator";

interface LpZohoFormCardProps {
  zohoFormUrl?: string;
}

export default function LpZohoFormCard({ zohoFormUrl }: LpZohoFormCardProps) {
  const searchParams = useSearchParams();
  const [selectedEstimate, setSelectedEstimate] = useState<LpEstimateEventDetail | null>(null);

  const extraQueryParams = useMemo(() => {
    const params: Record<string, string> = {
      lead_type: "MARKETING",
    };
    for (const key of UTM_PARAM_KEYS) {
      const value = searchParams.get(key)?.trim();
      if (value) {
        params[key] = value.slice(0, 120);
      }
    }
    return params;
  }, [searchParams]);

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
    <div id="lead-form" className="scroll-mt-24 space-y-3">
      {selectedEstimate ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl bg-[#142B3B] border border-[#B69A6A]/50 px-4 py-2.5 text-xs text-slate-100 shadow-md"
        >
          <span className="font-semibold text-[#B69A6A]">Estimator Benchmark:</span>{" "}
          {formatINR(selectedEstimate.totalDebt)} debt • {selectedEstimate.statusLabel} (Illustrative OTS{" "}
          <strong className="text-white">{formatINR(selectedEstimate.otsBenchmark)}</strong>)
        </div>
      ) : null}

      <ZohoForm
        kicker="Confidential Enquiry • Step 1 of 2"
        title="Request Free Case Review"
        subtitle="100% confidential. Submissions are received securely by Loan Settlement Expert."
        noticeBanner={LP_CONFIG.formMandatoryNote}
        zohoFormUrl={zohoFormUrl}
        extraQueryParams={extraQueryParams}
        className="shadow-2xl border-slate-200"
      />
    </div>
  );
}
