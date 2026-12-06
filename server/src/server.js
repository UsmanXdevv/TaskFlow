
import "dotenv/config";

import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import app from "./app.js";
import connectDB from "./config/db.js";

let server;
let isShuttingDown = false;

// Environment validation
const validateEnvironment = () => {
  const requiredVariables = [
    "MONGODB_URI",
    "JWT_SECRET",
    "CLIENT_URL",
  ];

  const missingVariables = requiredVariables.filter(
    (key) => !process.env[key]?.trim()
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing environment variables: ${missingVariables.join(", ")}`
    );
  }

  if (Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
    throw new Error(
      "JWT_SECRET must be at least 32 bytes long"
    );
  }

  // Validate client origin
  try {
    const url = new URL(process.env.CLIENT_URL);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.origin !== process.env.CLIENT_URL
    ) {
      throw new Error("Invalid origin");
    }
  } catch {
    throw new Error(
      "CLIENT_URL must be an HTTP/HTTPS origin without a trailing slash"
    );
  }

  // Validate JWT expiry
  const expiry = process.env.JWT_EXPIRES_IN || "7d";

  if (!/^[1-9]\d*(s|m|h|d|w)$/.test(expiry)) {
    throw new Error(
      "JWT_EXPIRES_IN must be a positive duration such as 7d"
    );
  }

  jwt.sign(
    { sub: "startup-check" },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: expiry,
    }
  );

  // Validate port
  const port = Number(process.env.PORT || 5000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port number");
  }

  return port;
};

// Graceful shutdown
const shutdown = async (reason, exitCode = 0) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`Shutting down: ${reason}`);

  const forceShutdown = setTimeout(() => {
    console.error("Graceful shutdown timed out");
    process.exit(1);
  }, 10000);

  forceShutdown.unref();

  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    await mongoose.disconnect();

    console.log("Server and database connections closed");

    clearTimeout(forceShutdown);
    process.exit(exitCode);
  } catch (error) {
    console.error("Shutdown failed:", error.message);

    clearTimeout(forceShutdown);
    process.exit(1);
  }
};

// Process signals
process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
  void shutdown("Unhandled rejection", 1);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  void shutdown("Uncaught exception", 1);
});

// Start application
const startServer = async () => {
  try {
    const PORT = validateEnvironment();

    await connectDB();

    if (isShuttingDown) return;

    server = app.listen(PORT, () => {
      console.log(
        `TaskFlow API running at http://localhost:${PORT}`
      );

      console.log(
        `Environment: ${process.env.NODE_ENV || "development"}`
      );
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
      void shutdown("Server error", 1);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    await shutdown("Startup failure", 1);
  }
};

startServer();
