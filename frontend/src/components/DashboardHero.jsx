/**
 * @fileoverview Dashboard Hero introduction card.
 * Welcomes the user with the "Manage Your People" heading, description,
 * and a primary "Add New User" call-to-action button.
 */

/**
 * `DashboardHero` component.
 *
 * @param {Object} props - Component properties.
 * @param {Function} props.onAddUser - Handler triggered when clicking "Add New User".
 * @returns {JSX.Element} Hero section banner.
 */
function DashboardHero({ onAddUser }) {
  return (
    <section className="us-hero" aria-label="Dashboard overview">
      <div>
        <span className="us-hero-badge">
          <i className="bi bi-stars" aria-hidden="true" />
          <span>People Workspace</span>
        </span>
        <h1 className="us-hero-title">Manage Your People</h1>
        <p className="us-hero-desc">
          Organize, manage, and keep track of all your users in one place.
        </p>
      </div>

      <button
        type="button"
        className="us-btn-primary"
        onClick={onAddUser}
      >
        <i className="bi bi-plus-lg" aria-hidden="true" />
        <span>Add New User</span>
      </button>
    </section>
  );
}

export default DashboardHero;
