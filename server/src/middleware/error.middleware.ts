import { Request, Response, NextFunction } from 'express';

// Error handler tap trung
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err);
  res.status(500).json({ message: 'Loi may chu', detail: err.message });
};
