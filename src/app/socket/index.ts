import http from "node:http";
import { Server } from "socket.io";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

let ioInstance: Server | null = null;

const allowedOrigins = (process.env.CLIENT_URL ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const initSocket = (httpServer: http.Server): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });
  ioInstance = io;

  io.use(async (socket, next) => {
    try {
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(socket.handshake.headers),
      });

      if (!session?.user || session.user.isBlocked) {
        return next(new Error("Unauthorized"));
      }

      socket.data.userId = session.user.id;
      return next();
    } catch (error) {
      console.error("Socket authentication failed:", error);
      return next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const userId: string = socket.data.userId;
    const userRoom = `user:${userId}`;
    socket.join(userRoom);
    console.log(`Socket connected: ${socket.id} | User: ${userId}`);

    socket.on("disconnect", (reason) =>
      console.log(`Socket disconnected: ${socket.id} | Reason: ${reason}`),
    );
  });

  return io;
};

export const getIO = () => {
  if (!ioInstance) {
    throw new Error("Socket.io is not initialized yet");
  }
  return ioInstance;
};
