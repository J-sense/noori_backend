import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { checkAuth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { CommentsController } from "./comments.controller";
import {
  createCommentSchema,
  updateCommentSchema,
} from "./comments.schema";

const router = Router();

router.get("/post/:postId", CommentsController.getCommentsByPost);
router.post(
  "/",
  checkAuth(Role.ADMIN, Role.USER),
  validateRequest(createCommentSchema),
  CommentsController.createComment,
);
router.patch(
  "/:commentId",
  checkAuth(Role.ADMIN, Role.USER),
  validateRequest(updateCommentSchema),
  CommentsController.updateComment,
);
router.delete(
  "/:commentId",
  checkAuth(Role.ADMIN, Role.USER),
  CommentsController.deleteComment,
);

export const CommentsRoute = router;
