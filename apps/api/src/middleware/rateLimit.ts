/**
 * Rate limit: 100 req/min per IP by default. Skip when valid API key is present (higher limit handled by API key middleware).
 */

const store = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = Number(process.env.MRCB_RATE_LIMIT_PER_MIN) || 100;

export function rateLimit(req: import("express").Request, res: import("express").Response, next: import("express").NextFunction): void {
  const key = (req as import("express").Request & { apiKey?: string }).apiKey ?? req.ip ?? "unknown";
  const now = Date.now();
  let entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    store.set(key, entry);
  }
  entry.count++;
  if (entry.count > MAX_PER_WINDOW) {
    res.status(429).json({ error: "Too many requests", retryAfter: Math.ceil((entry.resetAt - now) / 1000) });
    return;
  }
  next();
}
