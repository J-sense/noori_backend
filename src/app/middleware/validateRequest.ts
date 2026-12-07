import { NextFunction, Request, Response } from "express";
import { z } from "zod";

export const validateRequest = (zodSchema: z.ZodType) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      let payload = req.body;
        
      if (
        payload &&
        typeof payload === "object" &&
        typeof payload.data === "string"
      ) {
        payload = JSON.parse(payload.data);
      }

      const parsedResult = zodSchema.safeParse(payload);

      if (!parsedResult.success) {
        return next(parsedResult.error);
      }

      req.body = parsedResult.data;
      return next();
    } catch (error) {
      return next(error);
    }
  };
};
