/**
 * @fileoverview Mongoose schema and model definition for the `User` collection.
 * Defines field types, validation rules, data normalization options, and automatic timestamps.
 */

import mongoose from "mongoose";

/**
 * Schema representing a User document in MongoDB.
 *
 * Fields:
 * - `name`: User's full name (required, trimmed)
 * - `email`: User's unique email address (required, trimmed, normalized to lowercase)
 * - `age`: User's age in years (required, minimum value of 1)
 *
 * Schema Options:
 * - `timestamps: true` automatically manages `createdAt` and `updatedAt` Date fields.
 */
const userSchema = new mongoose.Schema(
  {
    // User's display or full name
    name: {
      type: String,
      required: [true, "Name is required"], // Validation error message when omitted
      trim: true, // Removes leading and trailing whitespace automatically
    },

    // User's email address (enforced unique across the collection)
    email: {
      type: String,
      required: [true, "Email is required"], // Validation error message when omitted
      unique: true, // Creates a unique index in MongoDB to prevent duplicate emails
      trim: true, // Strips surrounding spaces before saving
      lowercase: true, // Normalizes email casing for consistent lookups and uniqueness
    },

    // User's age (must be a positive number >= 1)
    age: {
      type: Number,
      required: [true, "Age is required"], // Validation error message when omitted
      min: 1, // Rejects zero or negative age values
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` fields to every user document
    timestamps: true,
  }
);

// Compile the schema into a Mongoose Model (maps to the "users" collection in MongoDB)
const User = mongoose.model("User", userSchema);

// Export the User model for use in controllers
export default User;