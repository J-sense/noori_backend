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

export const messageController = {
  sendMessage,
};
