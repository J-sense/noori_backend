export interface ICreateCommentPayload {
  postId: string;
  content: string;
  parentId?: string;
}

export interface IUpdateCommentPayload {
  content: string;
}

export interface ICommentQuery {
  page?: string;
  limit?: string;
}
