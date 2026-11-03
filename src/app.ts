import express, { Application, Request, Response } from "express";
import { indexRoutes } from "./app/routes";

const app: Application = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Application routes
app.use("/api/v1", indexRoutes);

// Basic health check route
app.get("/", (req: Request, res: Response) => {
  res.send("Hello, TypeScript + Express!");
});

export default app;
