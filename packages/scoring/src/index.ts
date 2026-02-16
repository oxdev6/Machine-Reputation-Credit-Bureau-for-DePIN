/**
 * @mrcb/scoring — Reputation and credit scoring engine
 */

export { computeScore, type ScoringInput, type ScoreExplanation } from "./engine.js";
export {
  reliabilityFromPerformance,
  riskCategoryFromRisk,
  performanceGradeFromScore,
  reliabilityContributions,
  riskContributions,
  type ReliabilityContributions,
  type RiskContributions,
} from "./reliability.js";
export { suggestMaxLoan, insuranceMultiplierFromRisk } from "./credit.js";
export {
  computeFraudSignals,
  buildRiskFromFraud,
  type FraudSignals,
} from "./fraud.js";
export {
  DEFAULT_RELIABILITY_WEIGHTS,
  DEFAULT_RISK_WEIGHTS,
  DEFAULT_GRADE_THRESHOLDS,
  DEFAULT_RISK_THRESHOLDS,
  type ReliabilityWeights,
  type RiskWeights,
} from "./weights.js";
