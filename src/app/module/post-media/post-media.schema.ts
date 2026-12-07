import { z } from "zod";
import { MediaType, PostVisibility } from "../../../generated/prisma/enums";
const postMediaItemSchema = z.object({
  url: z.string().trim().min(1, "Media URL is required"),
  type: z.nativeEnum(MediaType).optional().default(MediaType.IMAGE),
});

export const createPostSchema = z
  .object({
    content: z.string().trim().max(5000).optional(),
    postMedias: z.array(postMediaItemSchema).max(10).optional().default([]),
    visibility: z
      .nativeEnum(PostVisibility)
      .optional()
      .default(PostVisibility.PUBLIC),
    sharedPostId: z.string().trim().min(1).optional(),
  })
  .refine(
    (data) =>
      Boolean(data.content && data.content.length > 0) ||
      data.postMedias.length > 0 ||
      Boolean(data.sharedPostId),
    {
      message: "Post must include text content, media, or a shared post",
    },
  );

export const updatePostSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1, "Post ID is required"),
  }),
  body: z
    .object({
      content: z.string().trim().max(5000).optional(),
      visibility: z.nativeEnum(PostVisibility).optional(),
    })
    .refine(
      (data) => data.content !== undefined || data.visibility !== undefined,
      {
        message: "Provide content or visibility to update",
      },
    ),
});

export const postIdParamSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1, "Post ID is required"),
  }),
});
