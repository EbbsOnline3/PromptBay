import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, _res: Response, next: NextFunction) {
  const timestamp = new Date().toISOString().slice(11, 19);
  const method = req.method.padEnd(4);
  const url = req.path;
  console.log(`[${timestamp}] ${method} ${url}`);
  next();
}
