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
  try {
    // Attempt to connect to MongoDB using the URI stored in process.env.MONGO_URI
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Log the connected host name to confirm a successful database connection
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Log the failure reason for easier debugging during startup
    console.error("Database Connection Error:", error.message);

    // Exit the process with failure code (1) because the API cannot function without DB access
    process.exit(1);
  }
};

// Export the connection helper so server.js can invoke it during initialization
export default connectDB;