import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.statusCode || 500;
  console.error('[Error]', err.message);
  res.status(status).json({ success: false, message: err.message || 'Error interno del servidor' });
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ success: false, message: 'Ruta no encontrada' });
}
