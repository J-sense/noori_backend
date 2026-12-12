import express from "express";
import { checkAuth } from "../../middleware/checkAuth";
import { chatController } from "./chat.controller";

const router = express.Router();

router.post(
  "/:receiverId",
  checkAuth(),
  chatController.createOrGetConversation,
);

export const conversationRoutes = router;
