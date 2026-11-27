/**
 * @fileoverview Entry point for the Full Stack User Management System backend API.
 * Configures environment variables, connects to MongoDB, registers Express middleware
 * and API routes, and starts the HTTP server.
 */

import userRoutes from "./routes/userRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

// Load environment variables (such as PORT and MONGO_URI) from the `.env` file into `process.env`
dotenv.config();

// Connect to the MongoDB database before handling incoming requests
connectDB();

// Create the Express application instance
const app = express();

// -------------------- Middleware Configuration --------------------

// Enable Cross-Origin Resource Sharing (CORS) so the React frontend can communicate with this API
app.use(cors());

// Parse incoming requests with JSON payloads and expose them on `req.body`
app.use(express.json());

// -------------------- API Route Registration --------------------

// Mount all user CRUD routes under the `/api/users` base path
app.use("/api/users", userRoutes);

// Health-check / Home Route to verify that the API server is reachable
app.get("/", (req, res) => {
  res.send("User Management API is Running...");
});

// -------------------- Server Initialization --------------------

// Use the port defined in environment variables, or fall back to port 5000 for local development
const PORT = process.env.PORT || 5000;

// Start listening for incoming HTTP connections on the configured port
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});