import { Request, Response } from "express";
import httpStatus from "http-status";

import { messageService } from "./message.service";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";

const sendMessage = catchAsync(async (req: Request, res: Response) => {
  const senderId = req.user!.id;
  const { receiverId, content } = req.body;

  const result = await messageService.sendMessage(
    senderId,
    receiverId,
    content,
  );

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Message sent successfully.",
    data: result,
  });
});

const getConversationMessages = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { conversationId } = req.params;

    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const cursor = req.query.cursor ? String(req.query.cursor) : undefined;

    const result = await messageService.getConversationMessages(
      conversationId as string,
      userId,
      limit,
      cursor,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Messages retrieved successfully.",
      meta: {
        page: 1,
        limit: result.meta.limit,
        total: result.data.length,
      },
      data: result.data,
    });
  },
);

export const messageController = {
  sendMessage,
  getConversationMessages,
};
