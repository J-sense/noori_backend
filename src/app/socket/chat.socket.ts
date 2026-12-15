import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { parseCookie } from "cookie";

import { prisma } from "../lib/prisma";
import { jwtUtils } from "../utils/jwt";
import { envVars } from "../config/env";

// Shared Socket.IO instance
let io: Server | null = null;

export const initializeSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: envVars.CLIENT_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Existing authentication middleware
  io.use(async (socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie;

      if (!cookieHeader) {
        return next(new Error("Unauthorized: No cookies provided."));
      }

      const cookies = parseCookie(cookieHeader);

      const sessionToken = cookies["better-auth.session_token"];

      if (!sessionToken) {
        return next(new Error("Unauthorized: No session token."));
      }

      const session = await prisma.session.findFirst({
        where: {
          token: sessionToken,
          expiresAt: { gt: new Date() },
        },
        include: { user: true },
      });

      if (!session?.user) {
        return next(new Error("Unauthorized: Invalid or expired session."));
      }

      const user = session.user;

      if (user.isBlocked) {
        return next(new Error("Unauthorized: User is blocked."));
      }

      const accessToken = cookies["accessToken"];

      if (!accessToken) {
        return next(new Error("Unauthorized: No access token."));
      }

      const verifiedToken = jwtUtils.verifyToken(
        accessToken,
        envVars.ACCESS_TOKEN_SECRET,
      );

      if (!verifiedToken.success || !verifiedToken.data) {
        return next(new Error("Unauthorized: Invalid access token."));
      }

      if (verifiedToken.data.userId !== user.id) {
        return next(new Error("Unauthorized: Token and session mismatch."));
      }

      socket.data.userId = user.id;

      next();
    } catch (error) {
      console.error("Socket authentication error:", error);
      next(new Error("Internal server error during authentication."));
    }
  });

  // Authenticated connection and private room
  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    socket.join(`user:${userId}`);

    console.log(`User connected: ${userId}`);
    console.log(`Joined private room: user:${userId}`);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${userId}`);
    });
  });

  return io;
};

// Access the initialized Socket.IO instance
export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized.");
  }

  return io;
};
