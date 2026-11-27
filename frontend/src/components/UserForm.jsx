/**
 * @fileoverview Controlled form component for creating a new user or updating an existing user.
 * Automatically switches between "Add New User" mode and "Update User" mode based on `selectedUser`.
 */

import { useState, useEffect } from "react";
import api from "../services/api";

/**
 * `UserForm` component.
 *
 * @param {Object} props - Component properties.
 * @param {Object|null} props.selectedUser - The user object currently selected for editing, or `null` when creating.
 * @param {Function} props.setSelectedUser - State setter to clear or change the selected user.
 * @param {Function} props.refreshUsers - Callback to trigger a reload of the user list after a mutation.
 * @returns {JSX.Element} Bootstrap-styled card containing the user form.
 */
function UserForm({
  selectedUser,
  setSelectedUser,
  refreshUsers,
}) {
  // Controlled form state for user input fields
  const [user, setUser] = useState({
    name: "",
    email: "",
    age: "",
  });

  /**
   * Synchronizes form fields whenever `selectedUser` changes.
   * When a user is clicked for editing in `UserList`, populates the inputs with their details.
   */
  useEffect(() => {
    if (selectedUser) {
      setUser({
        name: selectedUser.name,
        email: selectedUser.email,
        age: selectedUser.age,
      });
    }
  }, [selectedUser]);

  /**
   * Generic input change handler for all controlled form fields (`name`, `email`, `age`).
   * Uses the input's `name` attribute as a computed property key to update `user` state.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e - Input change event.
   */
  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  };

  /**
   * Handles form submission for both creating a new user (`POST`) and updating an existing one (`PUT`).
   * Resets form state, exits edit mode, and refreshes the user list upon success.
   *
   * @param {React.FormEvent<HTMLFormElement>} e - Form submit event.
   */
  const handleSubmit = async (e) => {
    // Prevent default browser page reload on form submission
    e.preventDefault();

    try {
      if (selectedUser) {
        // Edit mode: send PUT request to update the selected user by MongoDB `_id`
        await api.put(`/${selectedUser._id}`, user);
        alert("User updated successfully!");
      } else {
        // Create mode: send POST request to insert a new user record
        await api.post("/", user);
        alert("User added successfully!");
      }

      // Reset all controlled input fields back to empty strings
      setUser({
        name: "",
        email: "",
        age: "",
      });

      // Clear selectedUser so the form returns to "Add New User" mode
      setSelectedUser(null);

      // Notify parent component to re-fetch the updated users list
      refreshUsers();
    } catch (error) {
      // Log detailed error information to the browser console and alert the user
      console.log(error);
      alert("Operation failed!");
    }
  };

  return (
    <div className="card shadow-lg border-0 mb-4">
      {/* Card Header: dynamically displays "Update User" or "Add New User" */}
      <div className="card-header bg-primary text-white">
        <h3 className="mb-0 text-center">
          {selectedUser ? "Update User" : "Add New User"}
        </h3>
      </div>

      {/* Card Body: contains the controlled Bootstrap form */}
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          {/* Name Input Field */}
          <div className="mb-3">
            <label className="form-label fw-bold">
              Name
            </label>

            <input
              className="form-control"
              type="text"
              name="name"
              placeholder="Enter Name"
              value={user.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email Input Field */}
          <div className="mb-3">
            <label className="form-label fw-bold">
              Email
            </label>

            <input
              className="form-control"
              type="email"
              name="email"
              placeholder="Enter Email"
              value={user.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Age Input Field */}
          <div className="mb-4">
            <label className="form-label fw-bold">
              Age
            </label>

            <input
              className="form-control"
              type="number"
              name="age"
              placeholder="Enter Age"
              value={user.age}
              onChange={handleChange}
              required
            />
          </div>

          {/* Primary Submit Button (label adapts to create vs. update mode) */}
          <button
            type="submit"
            className="btn btn-primary"
          >
            {selectedUser ? "Update User" : "Add User"}
          </button>

          {/* Cancel Button: only shown during edit mode to discard changes and reset the form */}
          {selectedUser && (
            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => {
                // Exit edit mode
                setSelectedUser(null);

                // Clear form fields
                setUser({
                  name: "",
                  email: "",
                  age: "",
                });
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default UserForm;