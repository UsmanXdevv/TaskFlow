
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

const MAX_TOKEN_LENGTH = 4096;

const unauthorized = (res, message) =>
  res.status(401).json({
    success: false,
    message,
  });

const authenticate = async (req, res, next) => {
  try {
    // Validate server configuration
    if (!process.env.JWT_SECRET) {
      throw new Error(
        "JWT_SECRET is missing from environment variables"
      );
    }

    // Read authorization header
    const authHeader = req.headers.authorization;

    if (typeof authHeader !== "string") {
      return unauthorized(
        res,
        "Authentication required. Please log in."
      );
    }

    // Validate Bearer authentication format
    const match = authHeader.match(
      /^Bearer[ \t]+(\S+)$/i
    );

    if (!match) {
      return unauthorized(
        res,
        "Invalid authorization header"
      );
    }

    const token = match[1];

    // Prevent oversized tokens
    if (!token || token.length > MAX_TOKEN_LENGTH) {
      return unauthorized(
        res,
        "Invalid authentication token"
      );
    }

    // Verify token signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    // Validate token payload
    if (
      !decoded ||
      typeof decoded !== "object" ||
      typeof decoded.sub !== "string" ||
      !mongoose.isObjectIdOrHexString(decoded.sub) ||
      !Number.isFinite(decoded.exp)
    ) {
      return unauthorized(
        res,
        "Invalid authentication token"
      );
    }

    // Verify user still exists
    const user = await User.findById(decoded.sub)
      .select("-password");

    if (!user) {
      return unauthorized(
        res,
        "User account no longer exists"
      );
    }

    // Attach authenticated user
    req.user = user;

    return next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return unauthorized(
        res,
        "Invalid or expired authentication token"
      );
    }

    // Forward unexpected server/database errors
    return next(error);
  }
};

export default authenticate;
