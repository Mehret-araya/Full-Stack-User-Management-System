/**
 * @fileoverview Root application component.
 * Serves as the top-level React component that renders the main `Home` page.
 */

import Home from "./pages/Home";

/**
 * Root `App` component.
 *
 * @returns {JSX.Element} The rendered Home page component.
 */
function App() {
  // Render the primary User Management System dashboard
  return <Home />;
}

// Export App as the default component for `main.jsx`
export default App;