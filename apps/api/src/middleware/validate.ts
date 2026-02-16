/**
 * Request validation helpers. Returns 400 with error message when validation fails.
 */

import type { Request, Response, NextFunction } from "express";

export function requireBodyKeys(keys: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== "object") {
      res.status(400).json({ error: "Request body must be a JSON object" });
      return;
    }
    for (const key of keys) {
      if (body[key] === undefined || body[key] === null || body[key] === "") {
        res.status(400).json({ error: `Missing or empty required field: ${key}` });
        return;
      }
    }
    next();
  };
}

export function requireParam(name: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const value = req.params[name];
    if (!value || !String(value).trim()) {
      res.status(400).json({ error: `Missing or empty path parameter: ${name}` });
      return;
    }
    next();
  };
}
