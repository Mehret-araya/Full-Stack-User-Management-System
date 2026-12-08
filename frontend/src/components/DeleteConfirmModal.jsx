/**
 * @fileoverview Confirmation modal dialog for permanently deleting a user.
 * Replaces native `window.confirm` with an explicit, accessible SaaS dialog.
 */

import { useEffect } from "react";
import { getAvatarColors, getInitials } from "../utils/userHelpers";

/**
 * `DeleteConfirmModal` component.
 *
 * @param {Object} props - Component properties.
 * @param {Object|null} props.user - The user targeted for deletion.
 * @param {boolean} props.deleting - Whether the delete API call is currently in progress.
 * @param {Function} props.onClose - Closes the confirmation dialog without deleting.
 * @param {Function} props.onConfirm - Confirms deletion of `user`.
 * @returns {JSX.Element|null} Confirmation modal or `null` when no user is selected.
 */
function DeleteConfirmModal({ user, deleting, onClose, onConfirm }) {
  // Close on Escape key press unless deletion is currently in flight
  useEffect(() => {
    if (!user) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !deleting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [user, deleting, onClose]);

  if (!user) return null;

  const avatar = getAvatarColors(user.name);
  const initials = getInitials(user.name);

  return (
    <div
      className="us-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !deleting) {
          onClose();
        }
      }}
    >
      <div
        className="us-modal is-compact"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-desc"
      >
        <div className="us-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              className="us-state-icon is-error"
              style={{ width: 42, height: 42, borderRadius: 11, fontSize: "1.15rem", marginBottom: 0 }}
              aria-hidden="true"
            >
              <i className="bi bi-exclamation-triangle" />
            </div>
            <div>
              <h2 id="delete-modal-title" className="us-modal-title">
                Delete User
              </h2>
              <p className="us-modal-desc">This action cannot be undone.</p>
            </div>
          </div>

          <button
            type="button"
            className="us-modal-close"
            aria-label="Close dialog"
            disabled={deleting}
            onClick={onClose}
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <div className="us-modal-body">
          <p id="delete-modal-desc" style={{ margin: 0, fontSize: "0.93rem", color: "#24213A" }}>
            Are you sure you want to permanently remove this user from your directory?
          </p>

          <div className="us-delete-preview">
            <span
              className="us-avatar"
              style={{ backgroundColor: avatar.bg, color: avatar.color }}
              aria-hidden="true"
            >
              {initials}
            </span>
            <div>
              <p className="us-user-name" style={{ fontSize: "0.92rem" }}>
                {user.name}
              </p>
              <span className="us-user-email" style={{ fontSize: "0.84rem" }}>
                {user.email}
              </span>
            </div>
          </div>
        </div>

        <div className="us-modal-footer">
          <button
            type="button"
            className="us-btn-secondary"
            disabled={deleting}
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="us-btn-danger"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? (
              <>
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                />
                <span>Deleting...</span>
              </>
            ) : (
              <span>Delete User</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;
