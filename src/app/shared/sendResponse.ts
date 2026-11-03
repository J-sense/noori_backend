import { Response } from "express";

interface IResponseData<T> {
  statusCode: number;
  success: boolean;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
  data: T;
}

/**
 * Standard utility function to send consistent API responses across the app
 */
export const sendResponse = <T>(res: Response, data: IResponseData<T>): void => {
  res.status(data.statusCode).json({
    success: data.success,
    message: data.message || null,
    meta: data.meta || null || undefined,
    data: data.data,
  });
};

