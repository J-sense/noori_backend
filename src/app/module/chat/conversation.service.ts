
import { prisma } from "../../lib/prisma";

const getMyConversations = async (
  userId: string,
  page: number = 1,
  limit: number = 20,
) => {
  const skip = (page - 1) * limit;

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { participantOneId: userId },
        { participantTwoId: userId },
      ],
    },
    include: {
      participantOne: {
        select: {
          id: true,
          name: true,
          image: true,
          isBlocked: true,
        },
      },
      participantTwo: {
        select: {
          id: true,
          name: true,
          image: true,
          isBlocked: true,
        },
      },
      messages: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          id: true,
          content: true,
          senderId: true,
          isRead: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          messages: {
            where: {
              senderId: { not: userId },
              isRead: false,
            },
          },
        },
      },
    },
    orderBy: {
      lastMessageAt: "desc",
    },
    skip,
    take: limit,
  });

  const total = await prisma.conversation.count({
    where: {
      OR: [
        { participantOneId: userId },
        { participantTwoId: userId },
      ],
    },
  });

  const formattedConversations = conversations.map((conversation) => {
    const otherParticipant =
      conversation.participantOneId === userId
        ? conversation.participantTwo
        : conversation.participantOne;

    const { participantOne, participantTwo, messages, _count, ...rest } =
      conversation;

    return {
      ...rest,
      otherParticipant,
      lastMessage: messages[0] ?? null,
      unreadCount: _count.messages,
    };
  });

  return {
    meta: {
      page,
      limit,
      total,
      totalPage: Math.ceil(total / limit),
    },
    data: formattedConversations,
  };
};

export const conversationService = {
  getMyConversations,
};
