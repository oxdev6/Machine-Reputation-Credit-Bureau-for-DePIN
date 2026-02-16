/**
 * @mrcb/api — REST API for machine reputation and scores
 */

import express from "express";
import cors from "cors";
import { scoreRouter } from "./routes/score.js";
import { machineRouter } from "./routes/machine.js";
import { eventsRouter } from "./routes/events.js";
import { healthRouter } from "./routes/health.js";
import { rateLimit } from "./middleware/rateLimit.js";
import { apiKey } from "./middleware/apiKey.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(apiKey);
app.use(rateLimit);

app.use("/health", healthRouter);
app.use("/v1/scores", scoreRouter);
app.use("/v1/machines", machineRouter);
app.use("/v1/events", eventsRouter);

const port = process.env.PORT ?? 3000;
app.listen(port, () => {
  console.log(`MRC Bureau API listening on http://localhost:${port}`);
});

export default app;
