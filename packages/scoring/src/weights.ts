/**
 * Configurable scoring weights. Tune for calibration and risk appetite.
 */

export interface ReliabilityWeights {
  uptime: number;
  acceptance: number;
  utilization: number;
  tasks: number;
}

export interface RiskWeights {
  disputesLost: number;
  penalties: number;
  penaltyAmountPerUnit: number;
  sybilRisk: number;
  anomalyPerPattern: number;
}

export const DEFAULT_RELIABILITY_WEIGHTS: ReliabilityWeights = {
  uptime: 0.35,
  acceptance: 0.25,
  utilization: 0.2,
  tasks: 0.2,
};

export const DEFAULT_RISK_WEIGHTS: RiskWeights = {
  disputesLost: 15,
  penalties: 20,
  penaltyAmountPerUnit: 0.2,
  sybilRisk: 0.3,
  anomalyPerPattern: 25,
};

/** Grade thresholds: A >= 90, B >= 75, C >= 60, D < 60 */
export const DEFAULT_GRADE_THRESHOLDS = [90, 75, 60, 0] as const;

/** Risk category thresholds (total risk score): VeryHigh >= 60, High >= 35, Medium >= 15 */
export const DEFAULT_RISK_THRESHOLDS = { veryHigh: 60, high: 35, medium: 15 } as const;
