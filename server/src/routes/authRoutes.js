
import express from "express";
import rateLimit from "express-rate-limit";

import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../controllers/authController.js";

import authenticate from "../middleware/authMiddleware.js";

const router = express.Router();

const createAuthLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many authentication attempts. Please try again later.",
    },
  });

const registerLimiter = createAuthLimiter();
const loginLimiter = createAuthLimiter();

router.post("/register", registerLimiter, registerUser);
router.post("/login", loginLimiter, loginUser);
router.get("/me", authenticate, getCurrentUser);

export default router;
