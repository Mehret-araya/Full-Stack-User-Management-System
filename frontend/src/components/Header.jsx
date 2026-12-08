/**
 * @fileoverview Top navigation bar component for UserSpace.
 * Features the custom UserSpace brand mark, Dashboard/Users navigation links,
 * live workspace notification popover, and workspace profile dropdown.
 */

import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";

/**
 * `Header` component.
 *
 * @param {Object} props - Component properties.
 * @param {number} props.totalUsers - Live count of users fetched from the backend.
 * @param {number} props.recentUsersCount - Live count of users added in the last 7 days.
 * @param {boolean} props.hasApiError - Whether the latest API fetch encountered an error.
 * @param {Function} props.onAddUser - Opens the Create New User modal.
 * @returns {JSX.Element} Sticky top navigation bar.
 */
function Header({ totalUsers, recentUsersCount, hasApiError, adminEmail, onAddUser, onLogout, onInviteAdmin }) {
  const [openMenu, setOpenMenu] = useState(null); // "notifications" | "profile" | null
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const actionsRef = useRef(null);

  // Close open dropdowns when clicking outside the header action area
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (actionsRef.current && !actionsRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const toggleMenu = (menuName) => {
    setOpenMenu((prev) => (prev === menuName ? null : menuName));
  };

  return (
    <header className="us-header">
      <div className="us-header-inner">
        {/* Left: UserSpace Brand Logo */}
        <NavLink to="/" className="us-brand" onClick={() => setMobileNavOpen(false)}>
          <span className="us-brand-mark" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <span>UserSpace</span>
        </NavLink>

        {/* Center: Primary Navigation */}
        <nav
          className={`us-nav ${mobileNavOpen ? "is-open-mobile" : ""}`}
          aria-label="Primary navigation"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => `us-nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMobileNavOpen(false)}
          >
            <i className="bi bi-grid-1x2" aria-hidden="true" />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive }) => `us-nav-link ${isActive ? "active" : ""}`}
            onClick={() => setMobileNavOpen(false)}
          >
            <i className="bi bi-people" aria-hidden="true" />
            <span>Users</span>
          </NavLink>
        </nav>

        {/* Right: Notifications, Workspace Profile Dropdown, and Mobile Toggle */}
        <div className="us-header-actions" ref={actionsRef}>
          {/* Notification Bell */}
          <button
            type="button"
            className="us-icon-btn"
            aria-label="Workspace notifications"
            aria-expanded={openMenu === "notifications"}
            onClick={() => toggleMenu("notifications")}
          >
            <i className="bi bi-bell" aria-hidden="true" />
            {recentUsersCount > 0 && !hasApiError && (
              <span className="us-notif-dot" aria-hidden="true" />
            )}
          </button>

          {/* Profile Avatar & Dropdown */}
          <button
            type="button"
            className="us-profile-btn"
            aria-label="Workspace menu"
            aria-expanded={openMenu === "profile"}
            onClick={() => toggleMenu("profile")}
          >
            <span className="us-profile-avatar">US</span>
            <span className="us-profile-label">Workspace</span>
            <i className="bi bi-chevron-down" style={{ fontSize: "0.72rem", color: "#77718A" }} />
          </button>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            className="us-icon-btn us-mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((prev) => !prev)}
          >
            <i className={`bi ${mobileNavOpen ? "bi-x-lg" : "bi-list"}`} aria-hidden="true" />
          </button>

          {/* Notifications Dropdown */}
          {openMenu === "notifications" && (
            <div className="us-dropdown" role="menu">
              <div className="us-dropdown-header">
                <p className="us-dropdown-title">Workspace Activity</p>
                <p className="us-dropdown-sub">
                  {hasApiError
                    ? "Backend connection needs attention"
                    : "Synced with live MongoDB directory"}
                </p>
              </div>
              <div style={{ padding: "6px 8px", fontSize: "0.84rem", color: "#24213A" }}>
                {hasApiError ? (
                  <span style={{ color: "#E05252" }}>
                    <i className="bi bi-exclamation-circle me-2" />
                    Unable to load recent user records.
                  </span>
                ) : (
                  <span>
                    <i className="bi bi-check-circle me-2" style={{ color: "#16A37A" }} />
                    {recentUsersCount > 0
                      ? `${recentUsersCount} user${recentUsersCount === 1 ? "" : "s"} added in the last 7 days.`
                      : `${totalUsers} total user${totalUsers === 1 ? "" : "s"} in directory.`}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Profile Dropdown */}
          {openMenu === "profile" && (
            <div className="us-dropdown" role="menu">
              <div className="us-dropdown-header">
                <p className="us-dropdown-title">{adminEmail || "Admin workspace"}</p>
                <p className="us-dropdown-sub">
                  {totalUsers} {totalUsers === 1 ? "user record" : "user records"} managed
                </p>
              </div>

              <button
                type="button"
                className="us-dropdown-item"
                onClick={() => {
                  setOpenMenu(null);
                  onAddUser();
                }}
              >
                <i className="bi bi-person-plus" aria-hidden="true" />
                <span>Add New User</span>
              </button>

              <NavLink
                to="/users"
                className="us-dropdown-item"
                onClick={() => setOpenMenu(null)}
              >
                <i className="bi bi-people" aria-hidden="true" />
                <span>View All Users</span>
              </NavLink>

              <button
                type="button"
                className="us-dropdown-item"
                onClick={() => {
                  setOpenMenu(null);
                  onInviteAdmin();
                }}
              >
                <i className="bi bi-person-plus" aria-hidden="true" />
                <span>Invite administrator</span>
              </button>

              <div className="us-dropdown-divider" />
              <button
                type="button"
                className="us-dropdown-item is-logout"
                onClick={() => {
                  setOpenMenu(null);
                  onLogout();
                }}
              >
                <i className="bi bi-box-arrow-right" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
