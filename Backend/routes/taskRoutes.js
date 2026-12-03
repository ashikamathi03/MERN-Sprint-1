
const express = require("express");
const router = express.Router();

const {
  createTask,
  getAllTasks,
  updateTaskStatus
} = require("../Controllers/taskController");

const {
  verifyToken,
  adminOnly
} = require("../Middleware/authMiddleware");

// Create task (Admin only)
router.post("/", verifyToken, adminOnly, createTask);

// Get all tasks (Logged-in users)
router.get("/", verifyToken, getAllTasks);

// Update task status (Logged-in users)
router.put("/:id/status", verifyToken, updateTaskStatus);

module.exports = router;
