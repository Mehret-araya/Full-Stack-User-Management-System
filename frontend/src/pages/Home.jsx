/**
 * @fileoverview Main dashboard page (`Home`) for the User Management System.
 * Coordinates shared state between `UserForm` (create/edit) and `UserList` (read/delete),
 * including the currently selected user for editing and a refresh trigger to reload the table.
 */

import { useState } from "react";
import UserList from "../components/UserList";
import UserForm from "../components/UserForm";

/**
 * `Home` page component.
 *
 * State:
 * - `selectedUser`: Holds the user object being edited, or `null` when creating a new user.
 * - `refresh`: Boolean flag toggled whenever a user is created, updated, or deleted
 *   to instruct `UserList` to re-fetch the latest data from the backend.
 *
 * @returns {JSX.Element} Dashboard layout containing the form and user table.
 */
function Home() {
  // Stores the user selected from the table for editing (`null` = create mode)
  const [selectedUser, setSelectedUser] = useState(null);

  // Boolean toggle passed to UserList's useEffect dependency array to trigger re-fetching
  const [refresh, setRefresh] = useState(false);

  /**
   * Toggles the `refresh` state flag so `UserList` reloads users from the API.
   */
  const refreshUsers = () => {
    setRefresh(!refresh);
  };

  return (
    // Bootstrap container with top margin for clean page spacing
    <div className="container mt-5">
      {/* Application page heading */}
      <h1 className="text-center mb-4">
        User Management System
      </h1>

      {/* Create / Update user form component */}
      <UserForm
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        refreshUsers={refreshUsers}
      />

      {/* Visual divider between the user form and the users table */}
      <hr />

      {/* Users table component displaying all records with Edit and Delete actions */}
      <UserList
        setSelectedUser={setSelectedUser}
        refresh={refresh}
        refreshUsers={refreshUsers}
      />
    </div>
  );
}

export default Home;