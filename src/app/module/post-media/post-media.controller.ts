import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { IQueryParams } from "../../interfaces/query.interface";
import { PostMediaService } from "./post-media.service";

const createPostMedia = catchAsync(async (req, res) => {
  const body = req.body;
  const id = req.user?.id;
  const result = await PostMediaService.createPostMedia(id as string, body);
  sendResponse(res, {
    success: true,
    statusCode: 201,
    message: "Post created successfully",
    data: result,
  });
});
const getAllPost = catchAsync(async (req, res) => {
  const user = req.user!;
  const result = await PostMediaService.getAllPost(user.id, user.role);
  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Posts retrieved successfully",
    data: result,
  });
});

const getPublicPosts = catchAsync(async (req, res) => {
  const queryParams: IQueryParams = {};

  Object.entries(req.query).forEach(([key, value]) => {
    if (typeof value === "string") {
      queryParams[key] = value;
    }
  });

  const result = await PostMediaService.getPublicPosts(queryParams);
  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Public posts retrieved successfully",
    data: result,
  });
});

export const PostMediaController = {
  createPostMedia,
  getAllPost,
  getPublicPosts,
};
