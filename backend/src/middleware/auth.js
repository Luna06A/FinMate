
import jwt from "jsonwebtoken";
import { User } from "../models.js";

export async function protect(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ message: "Please sign in" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);

    if (!user || user.isActive === false) {
      return res.status(401).json({ message: "Account unavailable. Please contact support." });
    }

    req.userId = user.id;
    req.userRole = user.role || "user";
    next();
  } catch {
    return res.status(401).json({
      message: "Session expired. Please sign in again."
    });
  }
}

export function requireAdmin(req, res, next) {
  if (req.userRole !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  next();
}
