/**
 * Optional API key: X-API-Key or Authorization: Bearer <key>. Valid keys from MRCB_API_KEYS (comma-separated).
 * If valid, sets req.apiKey so rate limiter can allow higher limits for that key.
 */

const VALID_KEYS = new Set(
  (process.env.MRCB_API_KEYS ?? "").split(",").map((k) => k.trim()).filter(Boolean)
);

export function apiKey(
  req: import("express").Request & { apiKey?: string },
  _res: import("express").Response,
  next: import("express").NextFunction
): void {
  const header = req.headers["x-api-key"] ?? req.headers.authorization;
  const key = typeof header === "string" && header.startsWith("Bearer ") ? header.slice(7) : header;
  if (typeof key === "string" && VALID_KEYS.has(key)) req.apiKey = key;
  next();
}
