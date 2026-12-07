import { z } from "zod";

const commentContentSchema = z
  .string()
  .trim()
  .min(1, "Comment text cannot be empty")
  .max(5000, "Comment cannot exceed 5000 characters");

export const createCommentSchema = z.object({
  postId: z.string().trim().min(1, "Post ID is required"),
  content: commentContentSchema,
  parentId: z.string().trim().min(1, "Parent comment ID is invalid").optional(),
});

export const updateCommentSchema = z.object({
  content: commentContentSchema,
});
