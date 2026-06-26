import { Request, Response, NextFunction, RequestHandler } from 'express';

// Bao boc async controller de tu dong chuyen loi sang error middleware
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
