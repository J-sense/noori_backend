import HttpStatus from "http-status";
import AppError from "../../errorHelpers/AppError";
import { prisma } from "../../lib/prisma";

const sendMessage = async (
  senderId: string,
  receiverId: string,
  content: string,
) => {
  const trimmedContent = content?.trim();

  // 1. Validate message content
  if (!trimmedContent) {
    throw new AppError(
      HttpStatus.BAD_REQUEST,
      "Message content cannot be empty.",
    );
  }
  if (senderId === receiverId) {
    throw new AppError(
      HttpStatus.BAD_REQUEST,
      "You cannot send a message to yourself.",
    );
  }
  const receiver = await prisma.user.findUnique({
    where: { id: receiverId },
    select: { id: true },
  });
  if (!receiver) {
    throw new AppError(HttpStatus.NOT_FOUND, "Receiver not found.");
  }
  const [participantOneId, participantTwoId] = [senderId, receiverId].sort();
  return prisma.$transaction(async (tx) => {
    const conversation = await tx.conversation.upsert({
      where: {
        participantOneId_participantTwoId: {
          participantOneId,
          participantTwoId,
        },
      },
      create: {
        participantOneId,
        participantTwoId,
      },
      update: {},
    });
    const message = await tx.message.create({
      data: {
        conversationId: conversation.id,
        senderId,
        content: trimmedContent,
      },
    });
        const updatedConversation = await tx.conversation.update({
          where: {
            id: conversation.id,
          },
          data: {
            lastMessageText: trimmedContent,
            lastMessageAt: message.createdAt,
          },
        });
         return {
           conversation: updatedConversation,
           message,
         };
  });
};
export const messageService = {
  sendMessage,
};
