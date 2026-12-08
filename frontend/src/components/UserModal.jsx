/**
 * @fileoverview Modal dialog component for creating and editing users.
 * Switches seamlessly between "Create New User" and "Edit User" modes,
 * validates fields inline, submits via Axios, and reports toast notifications.
 */

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { extractApiErrorMessage, validateUserForm } from "../utils/userHelpers";

/**
 * `UserModal` component.
 *
 * Expects a React `key` derived from the active record (e.g., `selectedUser?._id || "new"`)
 * so initial state populates cleanly whenever the modal opens for a different user.
 *
 * @param {Object} props - Component properties.
 * @param {Object|null} props.selectedUser - User being edited, or `null` when creating a new user.
 * @param {Function} props.onClose - Closes the modal without saving.
 * @param {Function} props.onSuccess - Invoked after a successful create or update to refresh users.
 * @returns {JSX.Element} Accessible modal dialog.
 */
function UserModal({ selectedUser, onClose, onSuccess }) {
  const isEditing = Boolean(selectedUser);

  const [formValues, setFormValues] = useState(() => ({
    name: selectedUser?.name ?? "",
    email: selectedUser?.email ?? "",
    age: selectedUser?.age !== undefined && selectedUser?.age !== null ? String(selectedUser.age) : "",
  }));

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Allow dismissing the modal with the Escape key when not actively submitting
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, submitting]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitError) {
      setSubmitError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateUserForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    const payload = {
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      age: Number(formValues.age),
    };

    setSubmitting(true);
    setSubmitError("");

    try {
      if (isEditing) {
        await api.put(`/${selectedUser._id}`, payload);
        toast.success("User updated successfully!");
      } else {
        await api.post("/", payload);
        toast.success("User created successfully!");
      }

      await onSuccess();
      onClose();
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        isEditing ? "Failed to update user." : "Failed to create user."
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="us-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        className="us-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-modal-title"
      >
        {/* Modal Header */}
        <div className="us-modal-header">
          <div>
            <h2 id="user-modal-title" className="us-modal-title">
              {isEditing ? "Edit User" : "Create New User"}
            </h2>
            <p className="us-modal-desc">
              {isEditing
                ? "Update the user details below and save your changes."
                : "Enter the details below to add a new user to your directory."}
            </p>
          </div>

          <button
            type="button"
            className="us-modal-close"
            aria-label="Close modal"
            disabled={submitting}
            onClick={onClose}
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body & Footer */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="us-modal-body">
            {submitError && (
              <div className="us-alert-error" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="us-form-group">
              <label htmlFor="us-input-name" className="us-label">
                Full Name
              </label>
              <input
                id="us-input-name"
                type="text"
                name="name"
                className={`us-input ${fieldErrors.name ? "is-invalid" : ""}`}
                placeholder="e.g., Elena Vance"
                value={formValues.name}
                onChange={handleChange}
                disabled={submitting}
                autoFocus
              />
              {fieldErrors.name && (
                <p className="us-field-error">{fieldErrors.name}</p>
              )}
            </div>

            <div className="us-form-group">
              <label htmlFor="us-input-email" className="us-label">
                Email Address
              </label>
              <input
                id="us-input-email"
                type="email"
                name="email"
                className={`us-input ${fieldErrors.email ? "is-invalid" : ""}`}
                placeholder="e.g., elena@company.com"
                value={formValues.email}
                onChange={handleChange}
                disabled={submitting}
              />
              {fieldErrors.email && (
                <p className="us-field-error">{fieldErrors.email}</p>
              )}
            </div>

            <div className="us-form-group">
              <label htmlFor="us-input-age" className="us-label">
                Age
              </label>
              <input
                id="us-input-age"
                type="number"
                name="age"
                min="1"
                step="1"
                className={`us-input ${fieldErrors.age ? "is-invalid" : ""}`}
                placeholder="e.g., 29"
                value={formValues.age}
                onChange={handleChange}
                disabled={submitting}
              />
              {fieldErrors.age && (
                <p className="us-field-error">{fieldErrors.age}</p>
              )}
            </div>
          </div>

          <div className="us-modal-footer">
            <button
              type="button"
              className="us-btn-secondary"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="us-btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  />
                  <span>{isEditing ? "Saving..." : "Creating..."}</span>
                </>
              ) : (
                <span>{isEditing ? "Save Changes" : "Create User"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserModal;
