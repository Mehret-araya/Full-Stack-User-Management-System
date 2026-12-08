/**
 * @fileoverview Reusable empty state component for the user directory.
 * Displays an inviting empty-directory onboarding state ("No users yet")
 * or a clear search-empty state when a search query matches zero records.
 */

/**
 * `EmptyState` component.
 *
 * @param {Object} props - Component properties.
 * @param {boolean} props.isSearchEmpty - `true` when the directory has users but search returned 0 matches.
 * @param {string} props.searchQuery - Active search term.
 * @param {Function} props.onClearSearch - Clears the search input.
 * @param {Function} props.onAddUser - Opens the Create New User modal.
 * @returns {JSX.Element} Centered empty-state panel.
 */
function EmptyState({ isSearchEmpty, searchQuery, onClearSearch, onAddUser }) {
  if (isSearchEmpty) {
    return (
      <div className="us-state-box">
        <div className="us-state-icon" aria-hidden="true">
          <i className="bi bi-search" />
        </div>
        <h3 className="us-state-title">No matching users</h3>
        <p className="us-state-desc">
          We couldn&apos;t find any user matching &ldquo;{searchQuery}&rdquo;. Try another name or email.
        </p>
        <button type="button" className="us-btn-secondary" onClick={onClearSearch}>
          <i className="bi bi-x-circle" aria-hidden="true" />
          <span>Clear Search</span>
        </button>
      </div>
    );
  }

  return (
    <div className="us-state-box">
      <div className="us-state-icon" aria-hidden="true">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" y1="8" x2="19" y2="14" />
          <line x1="22" y1="11" x2="16" y2="11" />
        </svg>
      </div>
      <h3 className="us-state-title">No users yet</h3>
      <p className="us-state-desc">
        Start building your directory by adding your first user.
      </p>
      <button type="button" className="us-btn-primary" onClick={onAddUser}>
        <i className="bi bi-plus-lg" aria-hidden="true" />
        <span>Add Your First User</span>
      </button>
    </div>
  );
}

export default EmptyState;
