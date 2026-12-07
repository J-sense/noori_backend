import { PostVisibility, Role } from "../../../generated/prisma/enums";
import AppError from "../../errorHelpers/AppError";
import { prisma } from "../../lib/prisma";
import {
  ICommentQuery,
  ICreateCommentPayload,
  IUpdateCommentPayload,
} from "./comments.interface";

const commentAuthorSelect = {
  id: true,
  name: true,
  image: true,
};

const createComment = async (
  userId: string,
  payload: ICreateCommentPayload,
) => {
  const content = payload.content.trim();
  if (!content) {
    throw new AppError(400, "Comment text cannot be empty");
  }

  const post = await prisma.post.findFirst({
    where: {
      id: payload.postId,
      deletedAt: null,
      OR: [{ visibility: PostVisibility.PUBLIC }, { authorId: userId }],
    },
    select: { id: true },
  });

  if (!post) {
    throw new AppError(404, "Post not found or unavailable");
  }

  if (payload.parentId) {
    const parentComment = await prisma.comment.findFirst({
      where: {
        id: payload.parentId,
        postId: post.id,
        deletedAt: null,
      },
      select: { id: true },
    });

    if (!parentComment) {
      throw new AppError(404, "Parent comment not found");
    }
  }

  return prisma.$transaction(async (tx) => {
    const comment = await tx.comment.create({
      data: {
        content,
        postId: post.id,
        authorId: userId,
        parentId: payload.parentId ?? null,
      },
      include: {
        author: { select: commentAuthorSelect },
      },
    });

    await tx.post.update({
      where: { id: post.id },
      data: { commentCount: { increment: 1 } },
    });

    return comment;
  });
};

const getCommentsByPost = async (
  postId: string,
  query: ICommentQuery = {},
) => {
  const requestedPage = Number(query.page);
  const requestedLimit = Number(query.limit);
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const limit =
    Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 20;

  const post = await prisma.post.findFirst({
    where: {
      id: postId,
      visibility: PostVisibility.PUBLIC,
      deletedAt: null,
    },
    select: { id: true },
  });

  if (!post) {
    throw new AppError(404, "Public post not found");
  }

  const where = {
    postId: post.id,
    deletedAt: null,
  };
  const [total, comments] = await Promise.all([
    prisma.comment.count({ where }),
    prisma.comment.findMany({
      where,
      include: {
        author: { select: commentAuthorSelect },
      },
      orderBy: { createdAt: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    data: comments,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const updateComment = async (
  userId: string,
  commentId: string,
  payload: IUpdateCommentPayload,
) => {
  const content = payload.content.trim();
  if (!content) {
    throw new AppError(400, "Comment text cannot be empty");
  }

  const comment = await prisma.comment.findFirst({
    where: { id: commentId, deletedAt: null },
    select: { authorId: true },
  });

  if (!comment) {
    throw new AppError(404, "Comment not found");
  }
  if (comment.authorId !== userId) {
    throw new AppError(403, "You can only edit your own comments");
  }

  return prisma.comment.update({
    where: { id: commentId },
    data: { content, isEdited: true },
    include: {
      author: { select: commentAuthorSelect },
    },
  });
};

const deleteComment = async (
  userId: string,
  userRole: Role,
  commentId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const comment = await tx.comment.findFirst({
      where: { id: commentId, deletedAt: null },
      select: { id: true, authorId: true, postId: true },
    });

    if (!comment) {
      throw new AppError(404, "Comment not found");
    }
    if (comment.authorId !== userId && userRole !== Role.ADMIN) {
      throw new AppError(403, "You can only delete your own comments");
    }

    const deletedAt = new Date();
    const result = await tx.comment.updateMany({
      where: { id: comment.id, deletedAt: null },
      data: { deletedAt },
    });

    if (result.count === 0) {
      throw new AppError(404, "Comment not found");
    }

    await tx.post.update({
      where: { id: comment.postId },
      data: { commentCount: { decrement: 1 } },
    });

    return { id: comment.id, deletedAt };
  });
};

export const commentsService = {
  createComment,
  getCommentsByPost,
  updateComment,
  deleteComment,
};
