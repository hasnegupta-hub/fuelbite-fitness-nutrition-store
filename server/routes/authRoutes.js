
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";

import User from "../models/User.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

const COOKIE_NAME = "fuelbite_session";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Limit repeated authentication attempts.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many signup attempts. Please try again later.",
  },
});

function createSession(res, userId) {
  const token = jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie(COOKIE_NAME, token, cookieOptions);
}

// POST /api/auth/signup
router.post("/signup", signupLimiter, async (req, res) => {
  try {
    const { name, email: rawEmail, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof rawEmail !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Please provide valid name, email and password values.",
      });
    }

    const cleanName = name.trim();
    const email = rawEmail.trim().toLowerCase();

    if (!cleanName || !email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Name, email and password are required.",
      });
    }

    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        status: "error",
        message: "Name must contain between 2 and 80 characters.",
      });
    }

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        status: "error",
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        status: "error",
        message: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: cleanName,
      email,
      passwordHash,
    });

    createSession(res, user._id);

    return res.status(201).json({
      status: "success",
      message: "Account created successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists.",
      });
    }

    console.error("Signup error:", error);

    return res.status(500).json({
      status: "error",
      message: "Unable to create your account.",
    });
  }
});

// POST /api/auth/login
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email: rawEmail, password } = req.body || {};

    if (
      typeof rawEmail !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        status: "error",
        message: "Email and password are required.",
      });
    }

    const email = rawEmail.trim().toLowerCase();

    if (!email || !password || !emailRegex.test(email)) {
      return res.status(400).json({
        status: "error",
        message: "Please enter a valid email and password.",
      });
    }

    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password.",
      });
    }

    createSession(res, user._id);

    return res.status(200).json({
      status: "success",
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      status: "error",
      message: "Unable to log in.",
    });
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => {
  return res.status(200).json({
    status: "success",
    user: {
      id: req.authUser._id,
      name: req.authUser.name,
      email: req.authUser.email,
      phone: req.authUser.phone,
    },
  });
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    status: "success",
    message: "Logged out successfully.",
  });
});

export default router;
