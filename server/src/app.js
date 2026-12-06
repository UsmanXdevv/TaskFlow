
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === process.env.CLIENT_URL) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
    optionsSuccessStatus: 204,
  })
);

// Request body parser
app.use(express.json({ limit: "10kb" }));


// Serverless database initialization
app.use("/api", async (req, res, next) => {
  try {
    if (
      !process.env.JWT_SECRET ||
      Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32 ||
      !process.env.CLIENT_URL
    ) {
      throw new Error("Invalid server configuration");
    }

    await connectDB();
    next();
  } catch (error) {
    console.error("[TaskFlow] API initialization failed", {
      errorName: error.name,
      errorCode: error.code ?? null,
      mongoConfigured: Boolean(process.env.MONGODB_URI),
      jwtConfigured: Boolean(process.env.JWT_SECRET),
      jwtLength: Buffer.byteLength(process.env.JWT_SECRET || "", "utf8"),
      clientConfigured: Boolean(process.env.CLIENT_URL),
    });

    return res.status(503).json({
      success: false,
      message: "Service temporarily unavailable",
    });
  }
});

// Health and readiness endpoint
app.get("/api/v1/health", (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;

  return res.status(databaseReady ? 200 : 503).json({
    success: databaseReady,
    message: databaseReady
      ? "TaskFlow API is ready"
      : "Database connection is not ready",
  });
});

// Global API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please try again later.",
    });
  },
});

app.use("/api", apiLimiter);

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/notifications", notificationRoutes);

// Not found handler
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const isProduction = process.env.NODE_ENV === "production";

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large",
    });
  }

  if (error.message === "Origin not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Origin is not allowed",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: isProduction
        ? "Invalid data provided"
        : error.message,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this value already exists",
    });
  }

  const requestedStatus = Number(
    error.statusCode || error.status
  );

  const statusCode =
    Number.isInteger(requestedStatus) &&
    requestedStatus >= 400 &&
    requestedStatus <= 599
      ? requestedStatus
      : 500;

  if (statusCode >= 500) {
    console.error("API Error:", error);
  }

  return res.status(statusCode).json({
    success: false,
    message: isProduction
      ? statusCode >= 500
        ? "Internal server error"
        : "Request could not be processed"
      : error.message || "Internal server error",
  });
});

export default app;
