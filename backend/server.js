/**
 * @fileoverview Entry point for the Full Stack User Management System backend API.
 * Configures environment variables, connects to MongoDB, registers Express middleware
 * and API routes, and starts the HTTP server.
 */

import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { bootstrapAdmin, initializeAuth } from "./utils/auth.js";

// Resolve backend/.env relative to this file, regardless of the launch directory.
const backendDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(backendDir, ".env") });

// Create the Express application instance
const app = express();

// -------------------- Middleware Configuration --------------------

// Enable Cross-Origin Resource Sharing (CORS) so the React frontend can communicate with this API
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  credentials: true,
}));

// Parse incoming requests with JSON payloads and expose them on `req.body`
app.use(express.json());

// Public authentication endpoints issue and clear the admin session cookie.
app.use("/api/auth", authRoutes);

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

// Start accepting requests only after MongoDB is available.
const startServer = async () => {
  await initializeAuth();
  await connectDB();
  await bootstrapAdmin();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Backend startup failed:", error.message);
  process.exit(1);
});
