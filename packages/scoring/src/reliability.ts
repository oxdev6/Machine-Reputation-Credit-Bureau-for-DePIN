import type { PerformanceGrade, RiskCategory } from "@mrcb/core";
import type { PerformanceSnapshot, RiskSnapshot } from "@mrcb/core";
import { PERFORMANCE_GRADES } from "@mrcb/core";
import type { ReliabilityWeights, RiskWeights } from "./weights.js";
import {
  DEFAULT_RELIABILITY_WEIGHTS,
  DEFAULT_RISK_WEIGHTS,
  DEFAULT_GRADE_THRESHOLDS,
  DEFAULT_RISK_THRESHOLDS,
} from "./weights.js";

/**
 * Compute reliability score (0–100) from performance snapshot.
 * Weights configurable; penalties applied when risk snapshot is provided.
 */
export function reliabilityFromPerformance(
  perf: PerformanceSnapshot,
  risk?: RiskSnapshot,
  weights: ReliabilityWeights = DEFAULT_RELIABILITY_WEIGHTS
): number {
  let score = 0;
  score += Math.min(100, perf.uptimePct) * weights.uptime;
  score += Math.min(1, Math.max(0, perf.acceptanceRate)) * 100 * weights.acceptance;
  score += Math.min(1, Math.max(0, perf.utilization)) * 100 * weights.utilization;
  const taskNorm = Math.min(1, perf.tasksCompleted / 100) * 100;
  score += taskNorm * weights.tasks;

  if (risk) {
    const penalty = risk.disputesLost * 5 + risk.penalties * 10 + risk.sybilRisk * 20;
    score = Math.max(0, score - penalty);
  }

  return Math.round(Math.min(100, Math.max(0, score)));
}

/**
 * Map risk snapshot to risk category using configurable weights and thresholds.
 */
export function riskCategoryFromRisk(
  risk: RiskSnapshot,
  weights: RiskWeights = DEFAULT_RISK_WEIGHTS,
  thresholds = DEFAULT_RISK_THRESHOLDS
): RiskCategory {
  const { disputesLost, penalties, penaltyAmount, sybilRisk, abnormalPatterns } = risk;
  const disputeScore = disputesLost * weights.disputesLost + penalties * weights.penalties;
  const penaltyScore = Math.min(100, penaltyAmount / 10) * weights.penaltyAmountPerUnit;
  const sybilScore = sybilRisk * 100 * weights.sybilRisk;
  const anomalyScore = abnormalPatterns.length * weights.anomalyPerPattern;
  const total = disputeScore + penaltyScore + sybilScore + anomalyScore;

  if (total >= thresholds.veryHigh) return "VeryHigh";
  if (total >= thresholds.high) return "High";
  if (total >= thresholds.medium) return "Medium";
  return "Low";
}

/**
 * Map numeric reliability score to performance grade A–D.
 */
export function performanceGradeFromScore(
  reliabilityScore: number,
  gradeThresholds: readonly number[] = DEFAULT_GRADE_THRESHOLDS
): PerformanceGrade {
  for (let i = 0; i < gradeThresholds.length; i++) {
    if (reliabilityScore >= gradeThresholds[i]) return PERFORMANCE_GRADES[i];
  }
  return "D";
}

/** Per-factor contribution to reliability (0–100 scale) before penalty and clamp. For explainability. */
export interface ReliabilityContributions {
  uptime: number;
  acceptance: number;
  utilization: number;
  tasks: number;
  /** Penalty applied from risk (disputes, penalties, sybil). */
  penalty: number;
  /** Sum of factors before penalty. */
  totalBeforePenalty: number;
  /** Final score after penalty and clamp. */
  total: number;
}

export function reliabilityContributions(
  perf: PerformanceSnapshot,
  risk?: RiskSnapshot,
  weights: ReliabilityWeights = DEFAULT_RELIABILITY_WEIGHTS
): ReliabilityContributions {
  const uptime = Math.min(100, perf.uptimePct) * weights.uptime;
  const acceptance = Math.min(1, Math.max(0, perf.acceptanceRate)) * 100 * weights.acceptance;
  const utilization = Math.min(1, Math.max(0, perf.utilization)) * 100 * weights.utilization;
  const taskNorm = Math.min(1, perf.tasksCompleted / 100) * 100;
  const tasks = taskNorm * weights.tasks;
  const totalBeforePenalty = uptime + acceptance + utilization + tasks;
  const penalty = risk
    ? risk.disputesLost * 5 + risk.penalties * 10 + risk.sybilRisk * 20
    : 0;
  const total = Math.round(Math.min(100, Math.max(0, totalBeforePenalty - penalty)));
  return {
    uptime: Math.round(uptime * 100) / 100,
    acceptance: Math.round(acceptance * 100) / 100,
    utilization: Math.round(utilization * 100) / 100,
    tasks: Math.round(tasks * 100) / 100,
    penalty,
    totalBeforePenalty: Math.round(totalBeforePenalty * 100) / 100,
    total,
  };
}

/** Per-factor contribution to risk score (raw). For explainability. */
export interface RiskContributions {
  disputesLost: number;
  penalties: number;
  penaltyAmount: number;
  sybilRisk: number;
  anomalyPatterns: number;
  total: number;
  category: RiskCategory;
}

export function riskContributions(
  risk: RiskSnapshot,
  weights: RiskWeights = DEFAULT_RISK_WEIGHTS,
  thresholds = DEFAULT_RISK_THRESHOLDS
): RiskContributions {
  const disputesLost = risk.disputesLost * weights.disputesLost;
  const penalties = risk.penalties * weights.penalties;
  const penaltyAmount = Math.min(100, risk.penaltyAmount / 10) * weights.penaltyAmountPerUnit;
  const sybilRisk = risk.sybilRisk * 100 * weights.sybilRisk;
  const anomalyPatterns = risk.abnormalPatterns.length * weights.anomalyPerPattern;
  const total = disputesLost + penalties + penaltyAmount + sybilRisk + anomalyPatterns;
  let category: RiskCategory = "Low";
  if (total >= thresholds.veryHigh) category = "VeryHigh";
  else if (total >= thresholds.high) category = "High";
  else if (total >= thresholds.medium) category = "Medium";
  return {
    disputesLost: Math.round(disputesLost * 100) / 100,
    penalties: Math.round(penalties * 100) / 100,
    penaltyAmount: Math.round(penaltyAmount * 100) / 100,
    sybilRisk: Math.round(sybilRisk * 100) / 100,
    anomalyPatterns: Math.round(anomalyPatterns * 100) / 100,
    total: Math.round(total * 100) / 100,
    category,
  };
}
