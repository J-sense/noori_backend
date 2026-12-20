import { Router } from "express";
import { AuthRoutes } from "../module/auth/auth.routes";
import { CommentsRoute } from "../module/comment/comments.route";
import { PostMediaRoute } from "../module/post-media/post-media.route";
import { ReactionRoute } from "../module/reaction/reaction.route";
import { messageRoutes } from "../module/message/message.route";
import { conversationRoutes } from "../module/chat/conversation.route";
import { deliverySlotsRoutes } from "../module/delivarySlots/delivary-slots.route";

const router = Router();

router.use("/auth", AuthRoutes);
router.use("/comments", CommentsRoute);
router.use("/post-media", PostMediaRoute);
router.use("/reactions", ReactionRoute);
router.use("/conversations", conversationRoutes);
router.use("/messages", messageRoutes);
router.use("/delivery-slots", deliverySlotsRoutes);

export const indexRoutes = router;
