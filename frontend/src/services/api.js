/**
 * @fileoverview Preconfigured Axios HTTP client for communicating with the backend User API.
 * Centralizes the API base URL so components can make concise relative requests
 * (e.g., `api.get("/")`, `api.post("/", data)`, `api.put("/:id", data)`, `api.delete("/:id")`).
 */

import axios from "axios";

/**
 * Axios instance targeting the backend `/api/users` endpoints.
 * Update `baseURL` if the backend server runs on a different host or port.
 */
const api = axios.create({
  baseURL: "http://localhost:5000/api/users",
});

// Export the configured Axios client for use in UserForm and UserList
export default api;