import { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Higher-order function to catch errors from async controller methods
 * and pass them to the global error handler or send a standard error response.
 */
export const catchAsync = (fn: RequestHandler) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      // If a global error middleware is set up, next(error) is typically called.
      // Alternatively, handle with standard response:
      res.status(500).json({
        success: false,
        message: "Something went wrong",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };
};

