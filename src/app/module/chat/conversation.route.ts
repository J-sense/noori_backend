import express from "express";
import { conversationController } from "./conversation.controller";
import { checkAuth } from "../../middleware/checkAuth";

const router = express.Router();

router.get("/", checkAuth(), conversationController.getMyConversations);

export const conversationRoutes = router;
