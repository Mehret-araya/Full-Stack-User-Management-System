/**
 * @fileoverview Root application component configuring client-side routing.
 * Maps `/` to the Dashboard overview and `/users` to the focused User Directory view.
 */

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { GuestRoute, ProtectedRoute } from "./components/AuthRoutes";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

/**
 * Root `App` component.
 *
 * @returns {JSX.Element} Router-wrapped UserSpace application.
 */
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/" element={<ProtectedRoute><Home view="dashboard" /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute><Home view="users" /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
