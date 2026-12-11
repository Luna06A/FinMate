
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models.js";
import { protect } from "../middleware/auth.js";

const router = Router();

const makeToken = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email || !password || password.length < 8) {
      return res.status(400).json({
        message: "Enter your name, email and a password of at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role: "user",
      isActive: true
    });

    res.status(201).json({
      token: makeToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (e) {
    next(e);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const normalizedEmail = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !await bcrypt.compare(password || "", user.password)) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: "Your account is inactive. Please contact support."
      });
    }

    res.json({
      token: makeToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    });
  } catch (e) {
    next(e);
  }
});

router.get("/me", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
      .select("name email role isActive");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || "user",
        isActive: user.isActive
      }
    });
  } catch (e) {
    next(e);
  }
});

export default router;
