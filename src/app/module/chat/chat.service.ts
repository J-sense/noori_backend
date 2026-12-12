import { prisma } from "../../lib/prisma";

const createOrGetConversation = async (
  currentUserId: string,
  receiverId: string,
) => {
  if (currentUserId === receiverId) {
    throw new Error("You cannot create a conversation with yourself.");
  }
  const receiver = await prisma.user.findUnique({
    where: { id: receiverId },
    select: { id: true },
  });
  if (!receiver) {
    throw new Error("Receiver not found.");
  }
  const [participantOneId, participantTwoId] = [
    currentUserId,
    receiverId,
  ].sort();
  const existingConversation = await prisma.conversation.findUnique({
    where: {
      participantOneId_participantTwoId: {
        participantOneId,
        participantTwoId,
      },
    },
    include: {
      participantOne: true,
      participantTwo: true,
    },
  });
  if (existingConversation) {
    return existingConversation;
  }
  // 5. Create new conversation
  const conversation = await prisma.conversation.create({
    data: {
      participantOneId,
      participantTwoId,
    },
    include: {
      participantOne: true,
      participantTwo: true,
    },
  });

  return conversation;
};
export const chatService = {
  createOrGetConversation,
};
