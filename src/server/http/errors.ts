import type { Response } from 'express';
import type { ApiError } from '../../shared/types';

export function sendError(res: Response, status: number, code: string, message: string): void {
  const body: ApiError = { error: { code, message } };
  res.status(status).json(body);
}
