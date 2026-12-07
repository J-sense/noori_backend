// Example Auth Service: handles business logic like database queries or calculations

import AppError from "../../errorHelpers/AppError";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { tokenUtils } from "../../utils/token";
import { ILoginPayload, IRegisterPayload } from "./auth.interface";

const registerUser = async (payload: IRegisterPayload) => {
  const { name, email, password, bio } = payload;
  const result = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
      role: "USER",
    },
  });
  if (!result.user) {
    throw new AppError(400, "Failed to register user.Please try again later.");
  }
  try {
    const memberResult = await prisma.$transaction(async (tx) => {
      const member = await tx.member.create({
        data: {
          userId: result.user.id,
          name: payload.name,
          email: payload.email,
          bio,
        },
      });
      return member;
    });

    return {
      user: result.user,
      member: memberResult,
    };
  } catch (error) {
    await prisma.user.delete({
      where: {
        id: result.user.id,
      },
    });
    throw new AppError(400, "Failed to create user.Try again latter");
  }
};

const loginUser = async (payload: ILoginPayload) => {
  // In a real application, verify user credentials & generate JWT token
  const result = await auth.api.signInEmail({
    body: {
      email: payload.email,
      password: payload.password,
    },
  });
  console.log("login result", result);
  const access_token = tokenUtils.getAccessToken({
    userId: result.user?.id,
    isBlocked: result.user?.isBlocked,
    role: result.user?.role,
    name: result.user.name,
    email: result.user.email,
  });
  const refresh_Token = tokenUtils.getRefreshToken({
    userId: result.user?.id,
    isBlocked: result.user?.isBlocked,
    role: result.user?.role,
    name: result.user.name,
    email: result.user.email,
  });

  return {
    accessToken: access_token,
    refreshToken: refresh_Token,
    user: result.user,
    token: result.token,
  };
};

export const AuthService = {
  registerUser,
  loginUser,
};
