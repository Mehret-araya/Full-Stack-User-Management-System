/**
 * @fileoverview Root application component configuring client-side routing.
 * Maps `/` to the Dashboard overview and `/users` to the focused User Directory view.
 */

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";

/**
 * Root `App` component.
 *
 * @returns {JSX.Element} Router-wrapped UserSpace application.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home view="dashboard" />} />
        <Route path="/users" element={<Home view="users" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
