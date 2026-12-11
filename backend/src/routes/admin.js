
import { Router } from "express";
import { User, Transaction, Budget, Goal } from "../models.js";
import { protect, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(protect, requireAdmin);

// Aggregated statistics only; no individual financial records.
router.get("/stats", async (req, res, next) => {
  try {
    const [users, activeUsers, transactions, budgets, goals] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: { $ne: false } }),
        Transaction.countDocuments(),
        Budget.countDocuments(),
        Goal.countDocuments()
      ]);

    res.json({
      users,
      activeUsers,
      inactiveUsers: users - activeUsers,
      transactions,
      budgets,
      goals
    });
  } catch (error) {
    next(error);
  }
});

// Account information only; never return financial records.
router.get("/users", async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim();

    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } }
          ]
        }
      : {};

    const users = await User.find(filter)
      .select("name email role isActive createdAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ users });
  } catch (error) {
    next(error);
  }
});

// Activate or deactivate a user account.
router.patch("/users/:id/status", async (req, res, next) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false."
      });
    }

    if (req.params.id === req.userId) {
      return res.status(400).json({
        message: "You cannot deactivate your own admin account."
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        message: "Admin accounts cannot be changed here."
      });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      message: isActive ? "Account activated." : "Account deactivated.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
