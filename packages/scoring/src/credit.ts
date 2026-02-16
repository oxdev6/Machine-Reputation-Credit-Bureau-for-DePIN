import type { RiskCategory } from "@mrcb/core";
import type { FinancialSnapshot } from "@mrcb/core";

/**
 * Suggest max safe loan (e.g. USD) from revenue and risk.
 * Conservative: multiple of monthly revenue, scaled down by risk.
 */
export function suggestMaxLoan(
  financial: FinancialSnapshot,
  riskCategory: RiskCategory
): number {
  const monthlyRevenue = financial.window === "30d" ? financial.revenue : financial.revenue / 3;
  const baseMultiple = 3; // e.g. 3x monthly revenue as baseline
  const riskMultipliers: Record<RiskCategory, number> = {
    Low: 1,
    Medium: 0.7,
    High: 0.4,
    VeryHigh: 0.2,
  };
  const mult = riskMultipliers[riskCategory] ?? 0.2;
  return Math.round(monthlyRevenue * baseMultiple * mult);
}

/**
 * Insurance premium multiplier from risk category (e.g. 0.8x–1.2x base).
 */
export function insuranceMultiplierFromRisk(riskCategory: RiskCategory): number {
  const map: Record<RiskCategory, number> = {
    Low: 0.8,
    Medium: 0.95,
    High: 1.1,
    VeryHigh: 1.3,
  };
  return map[riskCategory] ?? 1.0;
}
