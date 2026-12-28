export const WA_RATE = 0.099;
export const HOUSEHOLD_DEDUCTION = 1_000_000;
export const INCOME_MIN = 500_000;
export const INCOME_SLIDER_MAX = 10_000_000;
export const INCOME_HARD_MAX = 100_000_000;
export const DEFAULT_INCOME = 2_000_000;
export const DEFAULT_SHARE = 1;

export type FilingStatus = "household" | "single";

export type TaxInputs = {
  householdIncome: number;
  waSourceShare: number;
  filingStatus: FilingStatus;
};

export type TaxResult = {
  householdIncome: number;
  waSourceShare: number;
  filingStatus: FilingStatus;
  waSourceIncome: number;
  deduction: number;
  deductionProrated: boolean;
  taxableIncome: number;
  annualTax: number;
  fiveYearTax: number;
  belowThreshold: boolean;
};

export function clampIncome(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_INCOME;
  return Math.min(INCOME_HARD_MAX, Math.max(0, Math.round(value)));
}

export function clampShare(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SHARE;
  return Math.min(1, Math.max(0, value));
}

export function calculateWaTax(inputs: TaxInputs): TaxResult {
  const householdIncome = clampIncome(inputs.householdIncome);
  const waSourceShare = clampShare(inputs.waSourceShare);
  const filingStatus = inputs.filingStatus === "single" ? "single" : "household";
  const waSourceIncome = householdIncome * waSourceShare;
  const deductionProrated = waSourceShare < 1;
  const deduction = HOUSEHOLD_DEDUCTION * waSourceShare;
  const taxableIncome = Math.max(0, waSourceIncome - deduction);
  const annualTax = taxableIncome * WA_RATE;
  return {
    householdIncome,
    waSourceShare,
    filingStatus,
    waSourceIncome,
    deduction,
    deductionProrated,
    taxableIncome,
    annualTax,
    fiveYearTax: annualTax * 5,
    belowThreshold: householdIncome <= HOUSEHOLD_DEDUCTION,
  };
}

export function formatUsd(value: number, fractionDigits = 0): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatPercent(share: number): string {
  return `${Math.round(share * 1000) / 10}%`;
}

export function filingLabel(status: FilingStatus): string {
  return status === "single" ? "Single" : "Married / household";
}
