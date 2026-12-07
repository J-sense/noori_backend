import { NextFunction, Request, RequestHandler, Response } from "express";
import AppError from "../errorHelpers/AppError";

/**
 * Higher-order function to catch errors from async controller methods
 * and pass them to the global error handler or send a standard error response.
 */
export const catchAsync = (fn: RequestHandler) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      const statusCode = error instanceof AppError ? error.statusCode : 500;
      res.status(statusCode).json({
        success: false,
        message:
          error instanceof AppError ? error.message : "Something went wrong",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };
};

