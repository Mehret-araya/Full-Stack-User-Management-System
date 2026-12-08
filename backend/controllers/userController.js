/**
 * @fileoverview Controller functions for handling User CRUD operations.
 * Each handler receives an Express request/response pair, interacts with the
 * Mongoose `User` model, and returns appropriate JSON payloads and HTTP status codes.
 */

import User from "../models/User.js";

/**
 * Create a new user in the database.
 *
 * @desc    Create a new user
 * @route   POST /api/users
 * @access  Public
 * @param   {import("express").Request} req - Express request containing `{ name, email, age }` in `req.body`.
 * @param   {import("express").Response} res - Express response returning the created user (`201`) or error (`500`).
 * @returns {Promise<void>}
 */
export const createUser = async (req, res) => {
  try {
    // Extract validated user fields from the JSON request body
    const { name, email, age } = req.body;

    // Insert a new document into the MongoDB users collection
    const user = await User.create({
      name,
      email,
      age,
    });

    // Respond with HTTP 201 (Created) and the newly created user document
    res.status(201).json(user);
  } catch (error) {
    // Return HTTP 500 with the error message if validation or DB insertion fails
    res.status(500).json({ message: error.message });
  }
};

/**
 * Retrieve all users from the database.
 *
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Public
 * @param   {import("express").Request} req - Express request object.
 * @param   {import("express").Response} res - Express response returning an array of all users (`200`) or error (`500`).
 * @returns {Promise<void>}
 */
export const getUsers = async (req, res) => {
  try {
    // Query all documents in the User collection
    const users = await User.find();

    // Respond with HTTP 200 (OK) and the list of users
    res.status(200).json(users);
  } catch (error) {
    // Handle unexpected database query errors
    res.status(500).json({ message: error.message });
  }
};

/**
 * Return dashboard metrics and registration history calculated by MongoDB.
 * @route GET /api/users/analytics
 */
export const getUserAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const historyStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));

    const [result] = await User.aggregate([
      {
        $facet: {
          summary: [
            { $group: { _id: null, totalUsers: { $sum: 1 }, averageAge: { $avg: "$age" } } },
          ],
          newUsersThisMonth: [
            { $match: { createdAt: { $gte: currentMonthStart, $lt: nextMonthStart } } },
            { $count: "count" },
          ],
          registrations: [
            { $match: { createdAt: { $gte: historyStart, $lt: nextMonthStart } } },
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "UTC" } },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          recentUsers: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $limit: 5 },
            { $project: { name: 1, email: 1, age: 1, createdAt: 1 } },
          ],
        },
      },
    ]);

    const registrationsByMonth = new Map(
      (result?.registrations ?? []).map(({ _id, count }) => [_id, count]),
    );
    const registrations = Array.from({ length: 12 }, (_, index) => {
      const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + index, 1));
      const key = `${month.getUTCFullYear()}-${String(month.getUTCMonth() + 1).padStart(2, "0")}`;
      return { month: key, count: registrationsByMonth.get(key) ?? 0 };
    });
    const summary = result?.summary?.[0];

    res.status(200).json({
      totalUsers: summary?.totalUsers ?? 0,
      newUsersThisMonth: result?.newUsersThisMonth?.[0]?.count ?? 0,
      averageAge: summary?.averageAge == null ? null : Math.round(summary.averageAge * 10) / 10,
      registrations,
      recentUsers: result?.recentUsers ?? [],
    });
  } catch {
    res.status(500).json({ message: "Unable to load dashboard analytics. Please try again." });
  }
};

/**
 * Retrieve a single user by their MongoDB ObjectId.
 *
 * @desc    Get one user by ID
 * @route   GET /api/users/:id
 * @access  Public
 * @param   {import("express").Request} req - Express request with `req.params.id` set to the user's ObjectId.
 * @param   {import("express").Response} res - Express response returning the user (`200`), not found (`404`), or error (`500`).
 * @returns {Promise<void>}
 */
export const getUserById = async (req, res) => {
  try {
    // Look up the user document matching the URL `:id` parameter
    const user = await User.findById(req.params.id);

    // If no document matches the provided ID, return HTTP 404 (Not Found)
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Respond with HTTP 200 (OK) and the found user document
    res.status(200).json(user);
  } catch (error) {
    // Handle invalid ObjectId formats or database failures
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update an existing user's information by their MongoDB ObjectId.
 *
 * @desc    Update user by ID
 * @route   PUT /api/users/:id
 * @access  Public
 * @param   {import("express").Request} req - Express request with `req.params.id` and update fields in `req.body`.
 * @param   {import("express").Response} res - Express response returning the updated user (`200`), not found (`404`), or error (`500`).
 * @returns {Promise<void>}
 */
export const updateUser = async (req, res) => {
  try {
    // Find user by ID and apply the updates from req.body
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // Return the modified document rather than the original
        runValidators: true, // Enforce Mongoose schema validators on update
      }
    );

    // If the user ID does not exist in the database, return HTTP 404
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Respond with HTTP 200 (OK) and the updated user document
    res.status(200).json(user);
  } catch (error) {
    // Handle validation errors (e.g., duplicate email, invalid age) or DB errors
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete a user permanently from the database by their MongoDB ObjectId.
 *
 * @desc    Delete user by ID
 * @route   DELETE /api/users/:id
 * @access  Public
 * @param   {import("express").Request} req - Express request with `req.params.id` set to the user's ObjectId.
 * @param   {import("express").Response} res - Express response returning a confirmation message (`200`), not found (`404`), or error (`500`).
 * @returns {Promise<void>}
 */
export const deleteUser = async (req, res) => {
  try {
    // Locate the user by ID and remove them from the collection
    const user = await User.findByIdAndDelete(req.params.id);

    // If no matching user was found to delete, return HTTP 404
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Respond with HTTP 200 (OK) and a deletion confirmation message
    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    // Handle malformed IDs or unexpected database failures
    res.status(500).json({ message: error.message });
  }
};
