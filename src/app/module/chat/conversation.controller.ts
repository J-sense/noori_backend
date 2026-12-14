import { Request, Response } from "express";
import httpStatus from "http-status";

import { conversationService } from "./conversation.service";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";

const getMyConversations = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

  const result = await conversationService.getMyConversations(
    userId,
    page,
    limit,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Conversations retrieved successfully.",
    meta: result.meta,
    data: result.data,
  });
});

export const conversationController = {
  getMyConversations,
};
