import { Router } from "express";
import { AuthRoutes } from "../module/auth/auth.routes";
import { CommentsRoute } from "../module/comment/comments.route";
import { PostMediaRoute } from "../module/post-media/post-media.route";
import { ReactionRoute } from "../module/reaction/reaction.route";

const router = Router();

router.use("/auth", AuthRoutes);
router.use("/comments", CommentsRoute);
router.use("/post-media", PostMediaRoute);
router.use("/reactions", ReactionRoute);

export const indexRoutes = router;
