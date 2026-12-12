import app from "./app";
import http from "node:http";
import { initializeSocket } from "./app/socket/chat.socket";

const bootstrap = () => {
  try {
    const httpServer = http.createServer(app);

    // Initialize Socket.IO
    const io = initializeSocket(httpServer);

    httpServer.once("error", (error) => {
      console.error("HTTP server failed:", error);
      process.exitCode = 1;
    });

    httpServer.listen(5000, () => {
      console.log("Server is running on http://localhost:5000");
      console.log("Socket.IO server initialized successfully");
    });
  } catch (error) {
    console.log("Error in bootstrapping the server", error);
  }
};

bootstrap();
