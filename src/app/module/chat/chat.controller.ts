import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../shared/catchAsync";
import { chatService } from "./chat.service";
import { sendResponse } from "../../shared/sendResponse";

const createOrGetConversation = catchAsync(
  async (req: Request, res: Response) => {
    const currentUserId = req.user!.id;
    const { receiverId } = req.params;

    const result = await chatService.createOrGetConversation(
      currentUserId,
      receiverId as string,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: "Conversation retrieved successfully",
      data: result,
    });
  },
);

export const chatController = {
  createOrGetConversation,
};
