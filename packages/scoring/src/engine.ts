import type {
  MachineScore,
  PerformanceSnapshot,
  FinancialSnapshot,
  RiskSnapshot,
} from "@mrcb/core";
import type { IngestEvent } from "@mrcb/core";
import { DEFAULT_SCORING_VERSION } from "@mrcb/core";
import {
  reliabilityFromPerformance,
  riskCategoryFromRisk,
  performanceGradeFromScore,
  reliabilityContributions,
  riskContributions,
  type ReliabilityContributions,
  type RiskContributions,
} from "./reliability.js";
import { suggestMaxLoan, insuranceMultiplierFromRisk } from "./credit.js";
import { computeFraudSignals, buildRiskFromFraud } from "./fraud.js";

export interface ScoringInput {
  machineId: string;
  performance: PerformanceSnapshot;
  financial?: FinancialSnapshot;
  risk?: RiskSnapshot;
  /** If provided and risk is not set, fraud signals are computed and used to build risk. */
  events?: IngestEvent[];
  algorithmVersion?: string;
  /** When true, returned score includes an explanation (contributions, risk factors). */
  includeExplanation?: boolean;
}

/** Explainable breakdown of how the score was computed. For compliance and debugging. */
export interface ScoreExplanation {
  reliability: ReliabilityContributions;
  risk?: RiskContributions;
  algorithmVersion: string;
}

/**
 * Compute full machine score from performance, financial, and optional risk/events.
 * When risk is missing but events are provided, runs fraud detection and builds risk.
 * Deterministic for given inputs; versioned for reproducibility.
 * Set includeExplanation: true to get an explanation (reliability + risk contributions).
 */
export function computeScore(
  input: ScoringInput
): MachineScore & { explanation?: ScoreExplanation } {
  const {
    machineId,
    performance,
    financial,
    risk: inputRisk,
    events,
    algorithmVersion = DEFAULT_SCORING_VERSION,
    includeExplanation = false,
  } = input;

  let risk: RiskSnapshot | undefined = inputRisk;
  if (!risk && (events?.length ?? 0) > 0) {
    const fraud = computeFraudSignals(performance, financial, events);
    risk = buildRiskFromFraud(machineId, performance, fraud);
  }

  const reliabilityScore = reliabilityFromPerformance(performance, risk);
  const riskCategory = risk ? riskCategoryFromRisk(risk) : "Low";
  const performanceGrade = performanceGradeFromScore(reliabilityScore);

  const defaultFinancial: FinancialSnapshot = {
    machineId,
    revenue: 0,
    currency: "USD",
    window: "30d",
    timestamp: performance.timestamp,
  };
  const fin = financial ?? defaultFinancial;
  const maxSafeLoan = suggestMaxLoan(fin, riskCategory);
  const insuranceMultiplier = insuranceMultiplierFromRisk(riskCategory);

  const lastUpdated = new Date().toISOString();

  const score: MachineScore & { explanation?: ScoreExplanation } = {
    machineId,
    reliabilityScore,
    performanceGrade,
    riskCategory,
    maxSafeLoan,
    insuranceMultiplier,
    lastUpdated,
    algorithmVersion,
  };

  if (includeExplanation) {
    score.explanation = {
      reliability: reliabilityContributions(performance, risk),
      risk: risk ? riskContributions(risk) : undefined,
      algorithmVersion,
    };
  }

  return score;
}
