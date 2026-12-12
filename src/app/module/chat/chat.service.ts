import { prisma } from "../../lib/prisma";
import { ISendMessagePayload } from "./chat.interface";

const sendMessage = async (senderId: string, payload: ISendMessagePayload) => {
  const cleanContent = payload.content.trim();

  if (!cleanContent) {
    throw new Error("Message cannot be empty");
  }
  if (senderId === payload.receiverId) {
    throw new Error("You cannot send a message to yourself");
  }
  const receiver = await prisma.user.findUnique({
    where: { id: payload.receiverId },
    select: { id: true, isBlocked: true },
  });
  if (!receiver || receiver.isBlocked) {
    throw new Error("Receiver not found or unavailable");
  }
  const [participantOneId, participantTwoId] = [
    senderId,
    payload.receiverId,
  ].sort();
  return prisma.$transaction(async (tx) => {
    const conversation = await tx.conversation.upsert({
      where: {
        participantOneId_participantTwoId: {
          participantOneId,
          participantTwoId,
        },
      },
      update: {
        lastMessageText: cleanContent,
        lastMessageAt: new Date(),
      },
      create: {
        participantOneId,
        participantTwoId,
        lastMessageText: cleanContent,
        lastMessageAt: new Date(),
      },
    });
    const message = await tx.message.create({
      data: {
        conversationId: conversation.id,
        senderId,
        content: cleanContent,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return message;
  });
};
export const chatService = {
  sendMessage,
};
