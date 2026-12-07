import { Post } from "../../../generated/prisma/browser";
import {
  MediaType,
  PostVisibility,
  Role,
} from "../../../generated/prisma/enums";
import AppError from "../../errorHelpers/AppError";
import { IQueryParams } from "../../interfaces/query.interface";
import { prisma } from "../../lib/prisma";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { ICreatePostPayload } from "./post-media.interface";
import {
  postFilterableFields,
  postInclude,
  postSearchableFields,
} from "./post-media.constants";

const normalizeContent = (content?: string): string | null => {
  if (content === undefined) return null;
  const trimmed = content.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const createPostMedia = async (userId: string, payload: ICreatePostPayload) => {
  const user = await prisma.user.findFirstOrThrow({
    where: { id: userId },
    select: {
      id: true,
      isBlocked: true,
    },
  });
  if (!user) {
    throw new Error("User account not found");
  }

  if (user.isBlocked) {
    throw new Error("Your account is restricted from creating posts");
  }
  const cleanContent = normalizeContent(payload.content);
  const mediaList = payload.postMedias ?? [];
  const sharedPostId = payload.sharedPostId?.trim() || undefined;
  const visibility = payload.visibility ?? PostVisibility.PUBLIC;
  if (!cleanContent && mediaList.length === 0 && !sharedPostId) {
    throw new AppError(
      400,
      "Post must include text content, media, or a shared post",
    );
  }
  if (sharedPostId) {
    const originalPost = await prisma.post.findUnique({
      where: {
        id: sharedPostId,
        deletedAt: null,
      },
      select: {
        id: true,
        authorId: true,
        visibility: true,
      },
    });
    if (!originalPost) {
      throw new Error("Original post not found or unavailable to share");
    }
    if (
      originalPost.visibility === PostVisibility.ONLY_ME &&
      originalPost.authorId !== userId
    ) {
      throw new Error("Private posts cannot be shared");
    }
  }
  const newPost = await prisma.$transaction(async (tx) => {
    const post = await tx.post.create({
      data: {
        authorId: user?.id,
        content: cleanContent,
        visibility: visibility,
        sharedPostId: sharedPostId,
      },
      select: {
        id: true,
        content: true,
        visibility: true,
        sharedPostId: true,
      },
    });
    if (mediaList.length > 0) {
      await tx.postMedia.createMany({
        data: mediaList.map((item, index) => ({
          postId: post.id,
          url: item.url.trim(),
          type: item.type ?? MediaType.IMAGE,
          order: index,
        })),
      });
    }
    if (sharedPostId) {
      await tx.post.update({
        where: { id: sharedPostId },
        data: { shareCount: { increment: 1 } },
      });
    }

    return post.id;
  });
  return prisma.post.findUnique({
    where: { id: newPost },
    select: {
      author: true,
    },
  });
};
const getAllPost = async (userId: string, userRole: Role) => {
  const result = await prisma.post.findMany({
    where:
      userRole === Role.ADMIN
        ? { deletedAt: null }
        : {
            deletedAt: null,
            OR: [{ visibility: PostVisibility.PUBLIC }, { authorId: userId }],
          },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          image: true,
          member: {
            select: {
              username: true,
              avatarUrl: true,
            },
          },
        },
      },
      postMedias: {
        orderBy: {
          order: "asc",
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return result;
};

export const getPublicPosts = async (queryParams: IQueryParams) => {
  const queryBuilder = new QueryBuilder<Post>(prisma.post, queryParams, {
    searchableFields: postSearchableFields,
    filterableFields: postFilterableFields,
  });

  return queryBuilder
    .search()
    .filter()
    .where({
      visibility: PostVisibility.PUBLIC,
      deletedAt: null,
      AND: [
        {
          OR: [
            { sharedPostId: null },
            {
              sharedPost: {
                is: {
                  visibility: PostVisibility.PUBLIC,
                  deletedAt: null,
                },
              },
            },
          ],
        },
      ],
    })
    .sort()
    .paginate()
    .include(postInclude)
    .execute();
};

export const PostMediaService = {
  createPostMedia,
  getAllPost,
  getPublicPosts,
};
