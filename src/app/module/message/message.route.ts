import express from "express";
import { messageController } from "./message.controller";
import { checkAuth } from "../../middleware/checkAuth";

const router = express.Router();

router.post("/", checkAuth(), messageController.sendMessage);

export const messageRoutes = router;
