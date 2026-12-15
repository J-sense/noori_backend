import HttpStatus from "http-status";
import AppError from "../../errorHelpers/AppError";
import { prisma } from "../../lib/prisma";
import { getIO } from "../../socket/chat.socket";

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

  const result = await prisma.$transaction(async (tx) => {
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

  // Emit event after successful database transaction
  try {
    const io = getIO();

    io.to(`user:${receiverId}`).emit("new_message", {
      conversation: result.conversation,
      message: result.message,
    });
  } catch (error) {
    console.error("Socket message delivery failed:", error);
  }

  return result;
};
const getConversationMessages = async (
  conversationId: string,
  userId: string,
  limit: number = 20,
  cursor?: string,
) => {
  // 1. Verify conversation and participant access
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ participantOneId: userId }, { participantTwoId: userId }],
    },
    select: { id: true },
  });

  if (!conversation) {
    throw new AppError(
      HttpStatus.NOT_FOUND,
      "Conversation not found or access denied.",
    );
  }

  // 2. Validate cursor if provided
  if (cursor) {
    const cursorMessage = await prisma.message.findFirst({
      where: {
        id: cursor,
        conversationId,
      },
      select: { id: true },
    });

    if (!cursorMessage) {
      throw new AppError(HttpStatus.BAD_REQUEST, "Invalid message cursor.");
    }
  }

  // 3. Fetch messages
  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor && {
      cursor: { id: cursor },
      skip: 1,
    }),
    select: {
      id: true,
      content: true,
      senderId: true,
      isRead: true,
      createdAt: true,
      updatedAt: true,
      deletedAt: true,
      sender: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  // 4. Determine whether more messages exist
  const hasMore = messages.length > limit;

  if (hasMore) {
    messages.pop();
  }

  return {
    data: messages,
    meta: {
      limit,
      hasMore,
      nextCursor: hasMore ? (messages[messages.length - 1]?.id ?? null) : null,
    },
  };
};
export const messageService = {
  sendMessage,
  getConversationMessages,
};
