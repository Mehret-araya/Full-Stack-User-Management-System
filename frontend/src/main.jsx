/**
 * @fileoverview Frontend application entry point.
 * Mounts the React root component, loads Bootstrap CSS, Bootstrap Icons,
 * the UserSpace design system stylesheet, and configures toast notifications.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles/theme.css";

import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "#FFFFFF",
          color: "#24213A",
          border: "1px solid #EAE8F2",
          borderRadius: "12px",
          boxShadow: "0 10px 28px rgba(33, 27, 69, 0.1)",
          fontFamily: "Inter, sans-serif",
          fontSize: "0.9rem",
          fontWeight: 500,
        },
        success: {
          iconTheme: {
            primary: "#16A37A",
            secondary: "#FFFFFF",
          },
        },
        error: {
          iconTheme: {
            primary: "#E05252",
            secondary: "#FFFFFF",
          },
        },
      }}
    />

    <App />
  </React.StrictMode>
);
