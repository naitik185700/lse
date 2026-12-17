import type { CalculatorDefaults } from "../types/domain";

export interface SettlementEstimate {
  ccDebt: number;
  plDebt: number;
  totalDebt: number;
  waiverRate: number;
  settlementAmount: number;
  totalSavings: number;
  tenureMonths: number;
  monthlyEmi: number;
  settlementPercent: number;
  savingsPercent: number;
}

export function formatINR(val: number): string {
  if (!Number.isFinite(val) || val < 0) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val);
}

export function calculateSettlementEstimate(
  ccDebtInput: number,
  plDebtInput: number,
  tenureMonthsInput: number,
  waiverRateInput = 0.5
): SettlementEstimate {
  const ccDebt = Math.max(0, Number(ccDebtInput) || 0);
  const plDebt = Math.max(0, Number(plDebtInput) || 0);
  const tenureMonths = Math.max(1, Math.round(Number(tenureMonthsInput) || 6));
  const waiverRate = Math.min(0.85, Math.max(0.1, Number(waiverRateInput) || 0.5));

  const totalDebt = ccDebt + plDebt;
  const settlementAmount = Math.round(totalDebt * (1 - waiverRate));
  const totalSavings = totalDebt - settlementAmount;
  const monthlyEmi = tenureMonths > 0 ? Math.round(settlementAmount / tenureMonths) : 0;

  const settlementPercent =
    totalDebt > 0 ? Math.round((settlementAmount / totalDebt) * 100) : Math.round((1 - waiverRate) * 100);
  const savingsPercent =
    totalDebt > 0 ? Math.round((totalSavings / totalDebt) * 100) : Math.round(waiverRate * 100);

  return {
    ccDebt,
    plDebt,
    totalDebt,
    waiverRate,
    settlementAmount,
    totalSavings,
    tenureMonths,
    monthlyEmi,
    settlementPercent,
    savingsPercent,
  };
}

export const DEFAULT_CALCULATOR_DEFAULTS: CalculatorDefaults = {
  defaultCcDebt: 150000,
  defaultPlDebt: 250000,
  defaultTenure: 6,
  minTenure: 6,
  maxTenure: 36,
  waiverRate: 0.5,
  heading: "Expert Loan Settlement Solutions",
  subheading:
    "Calculate your estimated loan waiver, manageable monthly settlement EMI, and debt-free timeline based on typical settlement patterns.",
};
