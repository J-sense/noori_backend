import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { commentsService } from "./comments.service";

const getRouteParam = (value: string | string[] | undefined): string =>
  typeof value === "string" ? value : (value?.[0] ?? "");

const createComment = catchAsync(async (req, res) => {
  const result = await commentsService.createComment(req.user!.id, req.body);
  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Comment created successfully",
    data: result,
  });
});

const getCommentsByPost = catchAsync(async (req, res) => {
  const result = await commentsService.getCommentsByPost(
    getRouteParam(req.params.postId),
    {
      page: typeof req.query.page === "string" ? req.query.page : undefined,
      limit: typeof req.query.limit === "string" ? req.query.limit : undefined,
    },
  );
  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Comments retrieved successfully",
    data: result,
  });
});

const updateComment = catchAsync(async (req, res) => {
  const result = await commentsService.updateComment(
    req.user!.id,
    getRouteParam(req.params.commentId),
    req.body,
  );
  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Comment updated successfully",
    data: result,
  });
});

const deleteComment = catchAsync(async (req, res) => {
  const user = req.user!;
  const result = await commentsService.deleteComment(
    user.id,
    user.role,
    getRouteParam(req.params.commentId),
  );
  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Comment deleted successfully",
    data: result,
  });
});

export const CommentsController = {
  createComment,
  getCommentsByPost,
  updateComment,
  deleteComment,
};
