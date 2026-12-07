import { MediaType, PostVisibility } from "../../../generated/prisma/enums";

export interface IPostMediaInput {
  url: string;
  type?: MediaType;
}

export interface ICreatePostPayload {
  content?: string;
  postMedias?: IPostMediaInput[];
  visibility?: PostVisibility;
  sharedPostId?: string;
}

export interface IUpdatePostPayload {
  content?: string;
  visibility?: PostVisibility;
}

export interface IFeedQueryOptions {
  currentUserId?: string;
  limit?: number;
  cursor?: string;
}
