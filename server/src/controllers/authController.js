
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MAX_PASSWORD_BYTES = 72;

// Generate JWT
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error(
      "JWT_SECRET is missing from environment variables"
    );
  }

  return jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
};

// Format safe user response
const formatUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

// Validate request body
const isValidBody = (body) =>
  body !== null &&
  typeof body === "object" &&
  !Array.isArray(body);

// Validate email
const isValidEmail = (email) =>
  typeof email === "string" &&
  email.length <= 254 &&
  EMAIL_REGEX.test(email);

// Standard error response
const sendError = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

// ==========================================
// REGISTER USER
// ==========================================

export const registerUser = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return sendError(res, 400, "Invalid request body");
    }

    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return sendError(
        res,
        400,
        "Name, email and password are required"
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Name validation
    if (cleanName.length < 2 || cleanName.length > 50) {
      return sendError(
        res,
        400,
        "Name must be between 2 and 50 characters"
      );
    }

    // Email validation
    if (!isValidEmail(cleanEmail)) {
      return sendError(
        res,
        400,
        "Please provide a valid email"
      );
    }

    // Password validation
    if (password.length < 8) {
      return sendError(
        res,
        400,
        "Password must be at least 8 characters"
      );
    }

    if (
      Buffer.byteLength(password, "utf8") >
      MAX_PASSWORD_BYTES
    ) {
      return sendError(
        res,
        400,
        "Password cannot exceed 72 bytes"
      );
    }

    if (/\s/.test(password)) {
      return sendError(
        res,
        400,
        "Password cannot contain whitespace"
      );
    }

    // Check existing account
    const existingUser = await User.exists({
      email: cleanEmail,
    });

    if (existingUser) {
      return sendError(
        res,
        409,
        "An account with this email already exists"
      );
    }

    // Never accept role from public registration
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      role: "user",
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      data: {
        user: formatUser(user),
      },
    });
  } catch (error) {
    // Handle duplicate email race condition
    if (error.code === 11000) {
      return sendError(
        res,
        409,
        "An account with this email already exists"
      );
    }

    return next(error);
  }
};

// ==========================================
// LOGIN USER
// ==========================================

export const loginUser = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return sendError(res, 400, "Invalid request body");
    }

    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return sendError(
        res,
        400,
        "Email and password are required"
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    if (
      !isValidEmail(cleanEmail) ||
      Buffer.byteLength(password, "utf8") >
        MAX_PASSWORD_BYTES
    ) {
      return sendError(
        res,
        401,
        "Invalid email or password"
      );
    }

    // Explicitly include password for verification
    const user = await User.findOne({
      email: cleanEmail,
    }).select("+password");

    if (!user) {
      return sendError(
        res,
        401,
        "Invalid email or password"
      );
    }

    const isPasswordValid =
      await user.comparePassword(password);

    if (!isPasswordValid) {
      return sendError(
        res,
        401,
        "Invalid email or password"
      );
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: {
        user: formatUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ==========================================
// GET CURRENT USER
// ==========================================

export const getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user) {
      return sendError(
        res,
        401,
        "Authentication required"
      );
    }

    return res.status(200).json({
      success: true,
      data: {
        user: formatUser(req.user),
      },
    });
  } catch (error) {
    return next(error);
  }
};
