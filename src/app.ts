import express, { Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import logger from "./middleware/logger.js";
import authRoutes from "./routes/authRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import { AppDataSource } from "./config/dataSource.js";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(logger);


// Ensure TypeORM DataSource is initialized on every serverless cold start
app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    next();
  } catch (error) {
    next(error);
  }
});

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({ message: "Student Management TypeScript API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err: Error & { statusCode?: number }, _req: Request, res: Response, _next: NextFunction) => {
  res.status(err.statusCode || 500).json({
    message: err.message || "Internal Server Error",
  });
});

export default app;
