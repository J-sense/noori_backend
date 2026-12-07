import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import type { IToggleReactionPayload } from "./reaction.interface";
import { ReactionService } from "./reaction.service";

const getRouteParam = (value: string | string[] | undefined): string =>
  typeof value === "string" ? value : (value?.[0] ?? "");

const togglePostReaction = catchAsync(async (req, res) => {
  const payload: IToggleReactionPayload = req.body;
  const result = await ReactionService.togglePostReaction(
    req.user!.id,
    getRouteParam(req.params.postId),
    payload.type,
  );

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Post reaction toggled successfully",
    data: result,
  });
});

const toggleCommentReaction = catchAsync(async (req, res) => {
  const payload: IToggleReactionPayload = req.body;
  const result = await ReactionService.toggleCommentReaction(
    req.user!.id,
    getRouteParam(req.params.commentId),
    payload.type,
  );

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Comment reaction toggled successfully",
    data: result,
  });
});

export const ReactionController = {
  togglePostReaction,
  toggleCommentReaction,
};
