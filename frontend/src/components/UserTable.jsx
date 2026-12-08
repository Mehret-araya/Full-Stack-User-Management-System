/**
 * @fileoverview User Directory component ("All Users").
 * Renders the searchable, responsive user directory with loading skeletons,
 * error retry state, empty states, desktop table, and mobile card views.
 */

import EmptyState from "./EmptyState";
import { getAvatarColors, getInitials } from "../utils/userHelpers";

/**
 * `UserTable` component.
 *
 * @param {Object} props - Component properties.
 * @param {Array<Object>} props.users - Filtered array of user objects to display.
 * @param {number} props.totalCount - Total number of users in the directory before filtering.
 * @param {string} props.searchQuery - Controlled search input value.
 * @param {Function} props.onSearchChange - Handler to update the search query.
 * @param {Function} props.onClearSearch - Handler to clear the search query.
 * @param {boolean} props.loading - Whether users are currently being fetched.
 * @param {string|null} props.error - Error message if fetching failed, otherwise `null`.
 * @param {Function} props.onRetry - Retry callback when fetching fails.
 * @param {Function} props.onAddUser - Opens the Create New User modal.
 * @param {Function} props.onEditUser - Opens the Edit User modal for a given user.
 * @param {Function} props.onDeleteUser - Opens the Delete Confirmation dialog for a given user.
 * @returns {JSX.Element} Complete "All Users" directory card.
 */
function UserTable({
  users,
  totalCount,
  searchQuery,
  onSearchChange,
  onClearSearch,
  loading,
  error,
  onRetry,
  onAddUser,
  onEditUser,
  onDeleteUser,
}) {
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <section className="us-directory-card" aria-label="User directory">
      {/* Directory Header & Controls */}
      <div className="us-directory-header">
        <div>
          <h2 className="us-section-heading">
            <span>All Users</span>
            {!loading && !error && (
              <span className="us-count-pill">
                {hasSearch
                  ? `${users.length} of ${totalCount}`
                  : `${totalCount} ${totalCount === 1 ? "user" : "users"}`}
              </span>
            )}
          </h2>
          <p className="us-section-desc">
            Manage and organize your user records.
          </p>
        </div>

        <div className="us-directory-controls">
          {/* Search Input with Clear Button */}
          <div className="us-search-wrap">
            <i className="bi bi-search us-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="us-search-input"
              placeholder="Search by name or email..."
              aria-label="Search users"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {hasSearch && (
              <button
                type="button"
                className="us-search-clear"
                aria-label="Clear search"
                onClick={onClearSearch}
              >
                <i className="bi bi-x-lg" style={{ fontSize: "0.75rem" }} />
              </button>
            )}
          </div>

          <button type="button" className="us-btn-primary" onClick={onAddUser}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Loading State: Shimmer Skeleton Rows */}
      {loading && (
        <div className="us-table-wrap" aria-label="Loading users">
          <table className="us-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Age</th>
                <th className="is-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4].map((row) => (
                <tr key={row}>
                  <td>
                    <div className="us-user-cell">
                      <div
                        className="us-skeleton"
                        style={{ width: 38, height: 38, borderRadius: "50%" }}
                      />
                      <div className="us-skeleton" style={{ width: 135, height: 15 }} />
                    </div>
                  </td>
                  <td>
                    <div className="us-skeleton" style={{ width: 185, height: 14 }} />
                  </td>
                  <td>
                    <div className="us-skeleton" style={{ width: 58, height: 24, borderRadius: 999 }} />
                  </td>
                  <td>
                    <div className="us-actions-cell">
                      <div className="us-skeleton" style={{ width: 34, height: 34, borderRadius: 9 }} />
                      <div className="us-skeleton" style={{ width: 34, height: 34, borderRadius: 9 }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Error State with Retry */}
      {!loading && error && (
        <div className="us-state-box" role="alert">
          <div className="us-state-icon is-error" aria-hidden="true">
            <i className="bi bi-exclamation-triangle" />
          </div>
          <h3 className="us-state-title">Unable to load users</h3>
          <p className="us-state-desc">{error}</p>
          <button type="button" className="us-btn-primary" onClick={onRetry}>
            <i className="bi bi-arrow-clockwise" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty State (Directory Empty or Search Has 0 Matches) */}
      {!loading && !error && users.length === 0 && (
        <EmptyState
          isSearchEmpty={totalCount > 0 && hasSearch}
          searchQuery={searchQuery}
          onClearSearch={onClearSearch}
          onAddUser={onAddUser}
        />
      )}

      {/* Populated Directory: Desktop Table + Mobile Card List */}
      {!loading && !error && users.length > 0 && (
        <>
          {/* Desktop & Tablet Table */}
          <div className="us-table-wrap">
            <table className="us-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Age</th>
                  <th className="is-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const avatar = getAvatarColors(user.name);
                  const initials = getInitials(user.name);

                  return (
                    <tr key={user._id}>
                      <td>
                        <div className="us-user-cell">
                          <span
                            className="us-avatar"
                            style={{ backgroundColor: avatar.bg, color: avatar.color }}
                            aria-hidden="true"
                          >
                            {initials}
                          </span>
                          <span className="us-user-name">{user.name}</span>
                        </div>
                      </td>

                      <td>
                        <span className="us-user-email">{user.email}</span>
                      </td>

                      <td>
                        <span className="us-age-badge">{user.age} yrs</span>
                      </td>

                      <td>
                        <div className="us-actions-cell">
                          <button
                            type="button"
                            className="us-action-btn is-edit"
                            aria-label={`Edit ${user.name}`}
                            data-tooltip="Edit user"
                            onClick={() => onEditUser(user)}
                          >
                            <i className="bi bi-pencil" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            className="us-action-btn is-delete"
                            aria-label={`Delete ${user.name}`}
                            data-tooltip="Delete user"
                            onClick={() => onDeleteUser(user)}
                          >
                            <i className="bi bi-trash3" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="us-mobile-cards">
            {users.map((user) => {
              const avatar = getAvatarColors(user.name);
              const initials = getInitials(user.name);

              return (
                <article key={user._id} className="us-mobile-user-card">
                  <div className="us-mobile-user-top">
                    <div className="us-user-cell">
                      <span
                        className="us-avatar"
                        style={{ backgroundColor: avatar.bg, color: avatar.color }}
                        aria-hidden="true"
                      >
                        {initials}
                      </span>
                      <div>
                        <p className="us-user-name">{user.name}</p>
                        <span className="us-user-email">{user.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="us-mobile-user-footer">
                    <span className="us-age-badge">{user.age} yrs</span>
                    <div className="us-actions-cell">
                      <button
                        type="button"
                        className="us-action-btn is-edit"
                        aria-label={`Edit ${user.name}`}
                        onClick={() => onEditUser(user)}
                      >
                        <i className="bi bi-pencil" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="us-action-btn is-delete"
                        aria-label={`Delete ${user.name}`}
                        onClick={() => onDeleteUser(user)}
                      >
                        <i className="bi bi-trash3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export default UserTable;
