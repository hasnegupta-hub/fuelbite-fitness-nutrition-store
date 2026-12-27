
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  const token = req.cookies?.fuelbite_session;

  if (!token) {
    return res.status(401).json({
      status: "error",
      message: "Please log in to continue.",
    });
  }

  let decoded;

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      status: "error",
      message: "Your session is invalid or expired. Please log in again.",
    });
  }

  try {
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "Account not found.",
      });
    }

    req.authUser = user;
    return next();
  } catch (error) {
    next(error);
  }
}
