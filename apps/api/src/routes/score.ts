import { Router } from "express";
import { computeScore } from "@mrcb/scoring";
import type { PerformanceSnapshot, FinancialSnapshot, RiskSnapshot, IngestEvent } from "@mrcb/core";
import { getScore, setScore, getScoreHistory } from "../db/repo.js";
import { requireBodyKeys, requireParam } from "../middleware/validate.js";

export const scoreRouter = Router();

scoreRouter.get("/:machineId", requireParam("machineId"), (req, res) => {
  const { machineId } = req.params;
  const score = getScore(machineId);
  if (score) return res.json(score);
  res.status(404).json({ error: "Score not found", machineId });
});

scoreRouter.get("/:machineId/history", requireParam("machineId"), (req, res) => {
  const { machineId } = req.params;
  const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 100));
  const history = getScoreHistory(machineId, limit);
  res.json({ machineId, history });
});

scoreRouter.post("/compute", requireBodyKeys(["machineId", "performance"]), (req, res) => {
  try {
    const body = req.body as {
      machineId: string;
      performance: PerformanceSnapshot;
      financial?: FinancialSnapshot;
      risk?: RiskSnapshot;
      events?: IngestEvent[];
      includeExplanation?: boolean;
    };
    const explain = req.query.explain === "true" || body.includeExplanation === true;
    const result = computeScore({
      machineId: body.machineId,
      performance: body.performance,
      financial: body.financial,
      risk: body.risk,
      events: body.events,
      includeExplanation: explain,
    });
    const { explanation, ...score } = result;
    setScore(score);
    if (explanation) res.json({ ...score, explanation });
    else res.json(score);
  } catch (e) {
    res.status(500).json({ error: "Scoring failed", message: String(e) });
  }
});
