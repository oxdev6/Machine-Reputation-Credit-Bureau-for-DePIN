import { Router } from "express";
import type { MachineIdentity } from "@mrcb/core";
import { getMachine, setMachine, listMachines } from "../db/repo.js";
import { requireBodyKeys } from "../middleware/validate.js";

export const machineRouter = Router();

/**
 * GET /v1/machines
 * List registered machines (paginated).
 */
machineRouter.get("/", (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const offset = Math.max(0, Number(req.query.offset) || 0);
  const machines = listMachines(limit, offset);
  res.json({ machines, limit, offset });
});

/**
 * GET /v1/machines/:machineId
 * Returns machine passport (identity) if registered.
 */
machineRouter.get("/:machineId", (req, res) => {
  const { machineId } = req.params;
  const identity = getMachine(machineId);
  if (!identity) return res.status(404).json({ error: "Machine not found", machineId });
  res.json(identity);
});

/**
 * POST /v1/machines/register
 * Body: MachineIdentity (machineId, manufacturer, model, installDate, operatorId required).
 */
machineRouter.post("/register", requireBodyKeys(["machineId", "manufacturer", "model", "installDate", "operatorId"]), (req, res) => {
  try {
    const identity = req.body as MachineIdentity;
    const full: MachineIdentity = {
      ...identity,
      capabilities: Array.isArray(identity.capabilities) ? identity.capabilities : [],
      status: identity.status ?? "active",
    };
    setMachine(full);
    res.status(201).json(full);
  } catch (e) {
    res.status(500).json({ error: "Registration failed", message: String(e) });
  }
});
