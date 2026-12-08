/**
 * @fileoverview Express router defining RESTful endpoints for User resources.
 * Mounted at `/api/users` in `server.js`.
 */

import express from "express";
import requireAuth from "../middleware/requireAuth.js";

// Import CRUD controller handlers for user operations
import {
  createUser,
  getUsers,
  getUserAnalytics,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

// Initialize an isolated Express Router instance
const router = express.Router();

// All user CRUD and analytics routes require a valid admin session.
router.use(requireAuth);

// @route   POST /api/users/
// @desc    Create a new user
router.post("/", createUser);

// @route   GET /api/users/
// @desc    Fetch all users
router.get("/", getUsers);

// @route   GET /api/users/analytics
// @desc    Fetch MongoDB-backed dashboard analytics
router.get("/analytics", getUserAnalytics);

// @route   GET /api/users/:id
// @desc    Fetch a single user by MongoDB ID
router.get("/:id", getUserById);

// @route   PUT /api/users/:id
// @desc    Update an existing user by MongoDB ID
router.put("/:id", updateUser);

// @route   DELETE /api/users/:id
// @desc    Delete a user by MongoDB ID
router.delete("/:id", deleteUser);

// Export the configured router to be mounted in the main Express app
export default router;
