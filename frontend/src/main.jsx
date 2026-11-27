/**
 * @fileoverview Frontend application entry point.
 * Mounts the React root component into the DOM, loads Bootstrap CSS globally,
 * and initializes the react-hot-toast notification provider.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

// Import global Bootstrap 5 stylesheet so all components can use Bootstrap utility & layout classes
import "bootstrap/dist/css/bootstrap.min.css";

// Import Toaster to render toast notifications across the application
import { Toaster } from "react-hot-toast";

// Find the root DOM container defined in `index.html` and render the React component tree
ReactDOM.createRoot(document.getElementById("root")).render(
  // StrictMode activates additional development-time checks and warnings for React components
  <React.StrictMode>
    {/* Global toast notification container */}
    <Toaster />

    {/* Main application component */}
    <App />
  </React.StrictMode>
);