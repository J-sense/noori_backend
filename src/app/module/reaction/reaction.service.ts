import {
  PostVisibility,
  ReactionType,
} from "../../../generated/prisma/enums";
import AppError from "../../errorHelpers/AppError";
import { prisma } from "../../lib/prisma";

const togglePostReaction = async (
  userId: string,
  postId: string,
  reactionType: ReactionType,
) => {
  const post = await prisma.post.findFirst({
    where: {
      id: postId,
      deletedAt: null,
      OR: [{ visibility: PostVisibility.PUBLIC }, { authorId: userId }],
    },
    select: { id: true },
  });

  if (!post) {
    throw new AppError(404, "Post not found or unavailable");
  }

  return prisma.$transaction(async (tx) => {
    const existingReaction = await tx.reaction.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (!existingReaction) {
      const reaction = await tx.reaction.create({
        data: {
          userId,
          postId: post.id,
          commentId: null,
          type: reactionType,
        },
      });

      await tx.post.update({
        where: { id: post.id },
        data: { likeCount: { increment: 1 } },
      });

      return { action: "added" as const, reaction };
    }

    if (existingReaction.type === reactionType) {
      await tx.reaction.delete({
        where: { id: existingReaction.id },
      });

      await tx.post.update({
        where: { id: post.id },
        data: { likeCount: { decrement: 1 } },
      });

      return { action: "removed" as const, reaction: null };
    }

    const reaction = await tx.reaction.update({
      where: { id: existingReaction.id },
      data: { type: reactionType },
    });

    return { action: "updated" as const, reaction };
  });
};

const toggleCommentReaction = async (
  userId: string,
  commentId: string,
  reactionType: ReactionType,
) => {
  const comment = await prisma.comment.findFirst({
    where: {
      id: commentId,
      deletedAt: null,
      post: {
        is: {
          deletedAt: null,
          OR: [{ visibility: PostVisibility.PUBLIC }, { authorId: userId }],
        },
      },
    },
    select: { id: true },
  });

  if (!comment) {
    throw new AppError(404, "Comment not found or unavailable");
  }

  return prisma.$transaction(async (tx) => {
    const existingReaction = await tx.reaction.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId: comment.id,
        },
      },
    });

    if (!existingReaction) {
      const reaction = await tx.reaction.create({
        data: {
          userId,
          postId: null,
          commentId: comment.id,
          type: reactionType,
        },
      });

      return { action: "added" as const, reaction };
    }

    if (existingReaction.type === reactionType) {
      await tx.reaction.delete({
        where: { id: existingReaction.id },
      });

      return { action: "removed" as const, reaction: null };
    }

    const reaction = await tx.reaction.update({
      where: { id: existingReaction.id },
      data: { type: reactionType },
    });

    return { action: "updated" as const, reaction };
  });
};

export const ReactionService = {
  togglePostReaction,
  toggleCommentReaction,
};
