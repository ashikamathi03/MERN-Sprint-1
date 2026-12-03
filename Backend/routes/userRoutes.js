
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getAllUsers,
  updateUser,
  deleteUser
} = require("../Controllers/userController");

const {
  verifyToken,
  adminOnly
} = require("../Middleware/authMiddleware");

// User registration
router.post("/register", registerUser);

// User login
router.post("/login", loginUser);

// Admin: Add a new user
router.post("/admin/create", verifyToken, adminOnly, registerUser);

// Admin: Get all users
router.get("/", verifyToken, adminOnly, getAllUsers);

// Admin: Update user
router.put("/:id", verifyToken, adminOnly, updateUser);

// Admin: Delete user
router.delete("/:id", verifyToken, adminOnly, deleteUser);

module.exports = router;
