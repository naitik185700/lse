"use client";

import React, { useMemo, useState } from "react";
import { Calculator, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { formatINR } from "@shared/domain/settlement";
import { LP_CONFIG, REPAYMENT_STATUS_OPTIONS } from "./lpConfig";

const MIN_DEBT = 100_000;
const MAX_DEBT = 5_000_000;
const STEP_DEBT = 50_000;
const DEFAULT_DEBT = 750_000;

export const LP_ESTIMATE_EVENT = "lse-lp-select-estimate";

export interface LpEstimateEventDetail {
  totalDebt: number;
  statusId: string;
  statusLabel: string;
  otsBenchmark: number;
}

export default function LpSettlementCalculator() {
  const [totalDebt, setTotalDebt] = useState<number>(DEFAULT_DEBT);
  const [statusId, setStatusId] = useState<string>(REPAYMENT_STATUS_OPTIONS[0].id);

  const selectedStatus = useMemo(
    () =>
      REPAYMENT_STATUS_OPTIONS.find((item) => item.id === statusId) ??
      REPAYMENT_STATUS_OPTIONS[0],
    [statusId]
  );

  const otsBenchmark = Math.round(totalDebt * selectedStatus.ratio);
  const reliefBenchmark = Math.max(0, totalDebt - otsBenchmark);
  const reliefPercent = Math.round((1 - selectedStatus.ratio) * 100);
  const rangePct = (((totalDebt - MIN_DEBT) / (MAX_DEBT - MIN_DEBT)) * 100).toFixed(2);

  const handleDiscussEstimate = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const detail: LpEstimateEventDetail = {
      totalDebt,
      statusId: selectedStatus.id,
      statusLabel: selectedStatus.label,
      otsBenchmark,
    };
    window.dispatchEvent(new CustomEvent(LP_ESTIMATE_EVENT, { detail }));

    const formEl = document.getElementById("lead-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="settlement-estimator"
      aria-labelledby="estimator-heading"
      className="py-14 sm:py-20 bg-[#F7F8FA] border-y border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#142B3B]/10 text-[#142B3B] text-xs font-semibold tracking-wide">
            <Calculator className="w-3.5 h-3.5 text-[#B69A6A]" aria-hidden="true" />
            <span>Interactive Settlement Benchmark Tool</span>
          </span>
          <h2
            id="estimator-heading"
            className="mt-3 text-xl sm:text-3xl font-bold text-[#142B3B] tracking-tight"
          >
            Illustrative Unsecured Debt Settlement Estimator
          </h2>
          <p className="mt-2 text-xs sm:text-base text-[#687482] leading-relaxed">
            Adjust your total unsecured outstanding debt and repayment stage to view a realistic, non-binding OTS benchmark range.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Controls */}
            <div className="lg:col-span-7 min-w-0 p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-7 border-b lg:border-b-0 lg:border-r border-slate-200">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label
                    id="lp-debt-slider-label"
                    htmlFor="lp-debt-slider"
                    className="text-sm sm:text-base font-semibold text-[#263443]"
                  >
                    Total Unsecured Debt (Personal Loans + Credit Cards)
                  </label>
                  <output
                    htmlFor="lp-debt-slider"
                    className="text-base sm:text-lg font-bold text-[#142B3B] bg-slate-100 border border-slate-200 px-3.5 py-1 rounded-lg tabular-nums"
                  >
                    {formatINR(totalDebt)}
                  </output>
                </div>

                <div className="lp-range-wrap">
                  <input
                    id="lp-debt-slider"
                    name="totalDebt"
                    type="range"
                    min={MIN_DEBT}
                    max={MAX_DEBT}
                    step={STEP_DEBT}
                    value={totalDebt}
                    onChange={(e) => setTotalDebt(Number(e.target.value))}
                    aria-labelledby="lp-debt-slider-label"
                    aria-valuemin={MIN_DEBT}
                    aria-valuemax={MAX_DEBT}
                    aria-valuenow={totalDebt}
                    aria-valuetext={formatINR(totalDebt)}
                    style={{ ["--lp-range-pct" as string]: `${rangePct}%` }}
                    className="lp-range"
                  />
                </div>

                <div className="flex justify-between text-xs font-medium text-[#687482] mt-1 tabular-nums">
                  <span>{formatINR(MIN_DEBT)}</span>
                  <span>{formatINR(2_500_000)}</span>
                  <span>{formatINR(MAX_DEBT)}</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="lp-repayment-status"
                  className="block text-sm sm:text-base font-semibold text-[#263443] mb-2"
                >
                  Account Repayment Status
                </label>
                <select
                  id="lp-repayment-status"
                  name="repaymentStatus"
                  value={statusId}
                  onChange={(e) => setStatusId(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-base text-[#263443] focus:border-[#142B3B] focus:ring-2 focus:ring-[#142B3B]/20"
                >
                  {REPAYMENT_STATUS_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-[#687482]">{selectedStatus.helper}</p>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 leading-relaxed">
                <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <p>{LP_CONFIG.calculatorDisclaimer}</p>
              </div>
            </div>

            {/* Right Results */}
            <div className="lg:col-span-5 min-w-0 p-4 sm:p-8 lg:p-10 bg-[#0B1B28] text-white flex flex-col justify-between gap-5 sm:gap-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#B69A6A] font-semibold">
                  <span>Illustrative Breakdown</span>
                  <span className="px-2.5 py-0.5 rounded bg-[#B69A6A]/15 border border-[#B69A6A]/40 text-[#B69A6A]">
                    Ratio {(selectedStatus.ratio * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-slate-300">Illustrative OTS Benchmark</p>
                  <p
                    data-testid="ots-benchmark-value"
                    className="mt-1 text-2xl sm:text-3xl font-bold text-white tabular-nums"
                  >
                    {formatINR(otsBenchmark)}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#142B3B] border border-[#B69A6A]/35">
                  <p className="text-xs text-slate-200">
                    Illustrative Interest / Penalty Relief Benchmark ({reliefPercent}%)
                  </p>
                  <p
                    data-testid="relief-benchmark-value"
                    className="mt-1 text-2xl sm:text-3xl font-bold text-[#B69A6A] tabular-nums"
                  >
                    {formatINR(reliefBenchmark)}
                  </p>
                </div>

                <div className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-[#B69A6A] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Approved settlement amounts are always paid directly into your lender account after written OTS verification.
                  </span>
                </div>
              </div>

              <a
                href="#lead-form"
                onClick={handleDiscussEstimate}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md bg-[#B69A6A] hover:bg-[#A38756] text-[#0B1B28] font-semibold text-sm sm:text-base px-5 py-3 shadow-sm transition-colors"
              >
                <span>Discuss This Estimate Free</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
