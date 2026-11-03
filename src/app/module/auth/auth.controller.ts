import { Request, Response } from "express";
import { catchAsync } from "../../shared/catchAsync";
import { AuthService } from "./auth.service";

// Example Auth Controller using catchAsync to avoid repetitive try-catch blocks

const register = catchAsync(async (req: Request, res: Response) => {
  const result = await AuthService.registerUser(req.body);

  res.status(201).json({
    success: true,
    message: "User registered successfully!",
    data: result,
  });
});

const login = catchAsync(async (req: Request, res: Response) => {
  const result = await AuthService.loginUser(req.body);

  res.status(200).json({
    success: true,
    message: "User logged in successfully!",
    data: result,
  });
});

export const AuthController = {
  register,
  login,
};
