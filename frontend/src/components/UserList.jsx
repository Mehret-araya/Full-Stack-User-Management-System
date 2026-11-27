/**
 * @fileoverview UserList component that fetches and displays all registered users
 * in a responsive Bootstrap table, providing Edit and Delete actions for each record.
 */

import { useEffect, useState } from "react";
import api from "../services/api";

/**
 * `UserList` component.
 *
 * @param {Object} props - Component properties.
 * @param {Function} props.setSelectedUser - Sets the chosen user in `Home` state to populate `UserForm` for editing.
 * @param {boolean} props.refresh - Dependency flag toggled by parent to trigger re-fetching of users.
 * @param {Function} props.refreshUsers - Callback to notify parent to reload the user list after deletion.
 * @returns {JSX.Element} Bootstrap card containing the responsive users table.
 */
function UserList({ setSelectedUser, refresh, refreshUsers }) {
  // Local state holding the array of user objects fetched from the backend API
  const [users, setUsers] = useState([]);

  /**
   * Fetch the latest list of users on initial mount and whenever `refresh` toggles.
   */
  useEffect(() => {
    fetchUsers();
  }, [refresh]);

  /**
   * Retrieves all user records from `GET /api/users/` and updates component state.
   *
   * @async
   */
  const fetchUsers = async () => {
    try {
      // Request all users from the backend API
      const response = await api.get("/");

      // Store the returned array of user documents in state
      setUsers(response.data);
    } catch (error) {
      // Log any network or server errors encountered during fetch
      console.log(error);
    }
  };

  /**
   * Prompts the user for confirmation and deletes a user by MongoDB `_id`.
   *
   * @async
   * @param {string} id - MongoDB `_id` of the user to delete.
   */
  const deleteUser = async (id) => {
    // Ask for user confirmation before performing a destructive delete operation
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    // Abort deletion if the user clicked Cancel
    if (!confirmDelete) return;

    try {
      // Send DELETE request to remove the user from MongoDB
      await api.delete(`/${id}`);

      // Notify the user and refresh the table to reflect the deletion
      alert("User deleted successfully!");
      refreshUsers();
    } catch (error) {
      // Log the error and inform the user if deletion failed
      console.log(error);
      alert("Failed to delete user.");
    }
  };

  return (
    <div className="card shadow-lg border-0">
      {/* Card Header */}
      <div className="card-header bg-dark text-white">
        <h3 className="mb-0 text-center">
          Users List
        </h3>
      </div>

      {/* Card Body containing a horizontally scrollable responsive table */}
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-hover table-bordered">
            {/* Table Column Headers */}
            <thead className="table-dark">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th className="text-center">
                  Actions
                </th>
              </tr>
            </thead>

            {/* Table Body: renders rows when users exist, or an empty-state row otherwise */}
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  // Use MongoDB's unique `_id` as the React list key
                  <tr key={user._id}>
                    <td>{user.name}</td>

                    <td>{user.email}</td>

                    {/* Display user's age inside a styled Bootstrap badge */}
                    <td>
                      <span className="badge bg-info text-dark">
                        {user.age} years
                      </span>
                    </td>

                    {/* Row Action Buttons: Edit populates UserForm; Delete removes the record */}
                    <td className="text-center">
                      <button
                        className="btn btn-warning btn-sm me-2"
                        onClick={() => setSelectedUser(user)}
                      >
                        ✏️ Edit
                      </button>

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteUser(user._id)}
                      >
                        🗑 Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                // Empty-state fallback row displayed when no users are in the database
                <tr>
                  <td colSpan="4" className="text-center">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default UserList;