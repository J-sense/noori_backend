import { Router } from "express";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../../generated/prisma/enums";
import { validateRequest } from "../../middleware/validateRequest";
import { createPostSchema } from "./post-media.schema";
import { PostMediaController } from "./post-media.controller";

const router = Router();
router.get("/get-public-posts", PostMediaController.getPublicPosts);
router.post(
  "/create-post",
  checkAuth(Role.ADMIN, Role.USER),
  validateRequest(createPostSchema),
  PostMediaController.createPostMedia,
);
router.get(
  "/get-all-posts",
  checkAuth(Role.ADMIN, Role.USER),
  PostMediaController.getAllPost,
);

export const PostMediaRoute = router;
