import app from "./app";
import http from "node:http";
import { initSocket } from "./app/socket";
const bootstrap = () => {
  try {
    const httpServer = http.createServer(app);
    initSocket(httpServer);
    httpServer.once("error", (error) => {
      console.error("HTTP server failed:", error);
      process.exitCode = 1;
    });
    httpServer.listen(5000, () => {
      console.log(`Server is running on http://localhost:5000`);
    });
  } catch (error) {
    console.log("Error in bootstraping the server", error);
  }
};
bootstrap();
