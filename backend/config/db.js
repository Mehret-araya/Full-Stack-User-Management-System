/**
 * @fileoverview Database configuration module for connecting to MongoDB using Mongoose.
 * Reads the MongoDB connection string from environment variables and establishes
 * the database connection when the backend server starts.
 */

import mongoose from "mongoose";

/**
 * Establishes an asynchronous connection to the MongoDB database.
 *
 * Uses the `MONGO_URI` environment variable provided via `.env`.
 * If the connection fails, logs the error message and terminates the Node.js
 * process with a non-zero exit code so the application does not run without a database.
 *
 * @async
 * @function connectDB
 * @returns {Promise<void>} Resolves once the MongoDB connection is established.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    throw new Error(
      "Missing MONGO_URI. Add your MongoDB connection string to backend/.env (see backend/.env.example).",
    );
  }

  try {
    // Attempt to connect to MongoDB using the URI stored in backend/.env
    const conn = await mongoose.connect(mongoUri);

    // Log the connected host name to confirm a successful database connection
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Avoid logging the raw driver error because it can contain connection details.
    throw new Error(
      "Could not connect to MongoDB. Check MONGO_URI, network access, and MongoDB availability.",
      { cause: error },
    );
  }
};

// Export the connection helper so server.js can invoke it during initialization
export default connectDB;
