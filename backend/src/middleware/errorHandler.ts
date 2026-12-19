import { NextFunction, Request, Response } from 'express';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[API Error]', err.message);
  const status = err.message.includes('Format file') ? 400 : 500;
  res.status(status).json({
    error: err.message || 'Terjadi kesalahan pada server FitCheck.',
  });
}
