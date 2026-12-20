import { Request, Response } from "express";
import httpStatus from "http-status";

import { deliverySlotsService } from "./delivery-slots.service";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";

const createDeliverySlots = catchAsync(async (req: Request, res: Response) => {
  const result = await deliverySlotsService.createDeliverySlots(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Delivery slots created successfully.",
    data: result,
  });
});

const getAvailableDeliverySlots = catchAsync(
  async (req: Request, res: Response) => {
    const { date } = req.query;

    const result = await deliverySlotsService.getAvailableDeliverySlots(
      date as string,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Delivery slots retrieved successfully.",
      data: result,
    });
  },
);

export const deliverySlotsController = {
  createDeliverySlots,
  getAvailableDeliverySlots,
};
