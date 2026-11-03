import { Router } from "express";
import { AuthController } from "./auth.controller";

// Example Auth Routes: maps HTTP endpoints to controller methods

const router = Router();

router.post("/register", AuthController.register);
router.post("/login", AuthController.login);

export const AuthRoutes = router;

