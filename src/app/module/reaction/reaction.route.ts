import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { checkAuth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { ReactionController } from "./reaction.controller";
import { toggleReactionSchema } from "./reaction.schema";

const router = Router();

router.post(
  "/posts/:postId",
  checkAuth(Role.ADMIN, Role.USER),
  validateRequest(toggleReactionSchema),
  ReactionController.togglePostReaction,
);
router.post(
  "/comments/:commentId",
  checkAuth(Role.ADMIN, Role.USER),
  validateRequest(toggleReactionSchema),
  ReactionController.toggleCommentReaction,
);

export const ReactionRoute = router;
