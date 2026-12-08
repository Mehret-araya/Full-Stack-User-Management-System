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
  withCredentials: true,
});

export const authApi = axios.create({
  baseURL: "http://localhost:5000/api/auth",
  withCredentials: true,
});

const handleUnauthorized = (error) => {
  const requestUrl = error.config?.url ?? "";
  const isAuthSetupRequest = /\/(login|logout|me)(\?|$)/.test(requestUrl);
  if (error.response?.status === 401 && !isAuthSetupRequest) {
    window.dispatchEvent(new Event("userspace:unauthorized"));
  }
  return Promise.reject(error);
};

api.interceptors.response.use((response) => response, handleUnauthorized);
authApi.interceptors.response.use((response) => response, handleUnauthorized);

// Auth is held by an HttpOnly cookie, so JavaScript never reads the JWT.
export default api;
