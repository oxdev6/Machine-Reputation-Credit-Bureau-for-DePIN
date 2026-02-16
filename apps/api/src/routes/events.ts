import { Router } from "express";
import type { IngestEvent } from "@mrcb/core";
import { insertEvent, getEventsByMachine } from "../db/repo.js";
import { requireBodyKeys } from "../middleware/validate.js";

export const eventsRouter = Router();

/**
 * POST /v1/events
 * Body: IngestEvent
 * Ingests one event (from chain indexer or partner).
 */
eventsRouter.post("/", requireBodyKeys(["eventId", "type", "machineId", "timestamp", "source"]), (req, res) => {
  try {
    const event = req.body as IngestEvent;
    event.payload = event.payload && typeof event.payload === "object" ? event.payload : {};
    insertEvent(event);
    res.status(202).json({ accepted: true, eventId: event.eventId });
  } catch (e) {
    res.status(500).json({ error: "Ingest failed", message: String(e) });
  }
});

/**
 * GET /v1/events/:machineId?limit=1000
 * Returns ingested events for a machine (for aggregation or debugging).
 */
eventsRouter.get("/:machineId", (req, res) => {
  const { machineId } = req.params;
  const limit = Math.min(1000, Math.max(1, Number(req.query.limit) || 500));
  const events = getEventsByMachine(machineId, limit);
  res.json({ machineId, events });
});
