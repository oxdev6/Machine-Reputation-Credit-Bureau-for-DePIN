/**
 * Canonical output consumed by partners (lenders, insurers, dApps)
 */

export type PerformanceGrade = "A" | "B" | "C" | "D";

export type RiskCategory = "Low" | "Medium" | "High" | "VeryHigh";

export interface MachineScore {
  machineId: string;
  reliabilityScore: number; // 0–100
  performanceGrade: PerformanceGrade;
  riskCategory: RiskCategory;
  maxSafeLoan: number; // e.g. USD
  insuranceMultiplier: number; // e.g. 0.8–1.2
  lastUpdated: string; // ISO8601
  algorithmVersion: string;
  scoreHash?: string; // for on-chain verification
}
