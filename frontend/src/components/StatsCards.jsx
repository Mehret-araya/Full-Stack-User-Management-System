/**
 * @fileoverview Statistics KPI cards component.
 * Displays real-time metrics derived strictly from backend user records:
 * Total Users, Recently Added (last 7 days), and User Records.
 */

import { countRecentlyAddedUsers, getAverageAge } from "../utils/userHelpers";

/**
 * `StatsCards` component.
 *
 * @param {Object} props - Component properties.
 * @param {Array<Object>} props.users - Full array of user documents from the backend API.
 * @param {number} props.filteredCount - Number of users matching the active search filter.
 * @param {boolean} props.hasActiveSearch - Whether a search query is currently applied.
 * @param {boolean} props.loading - Shows shimmer skeleton placeholders while loading.
 * @returns {JSX.Element} Responsive 3-column grid of KPI cards.
 */
function StatsCards({ users, filteredCount, hasActiveSearch, loading }) {
  if (loading) {
    return (
      <section className="us-stats-grid" aria-label="Loading statistics">
        {[1, 2, 3].map((item) => (
          <div key={item} className="us-stat-card">
            <div style={{ flex: 1 }}>
              <div className="us-skeleton" style={{ width: "45%", height: 14, marginBottom: 12 }} />
              <div className="us-skeleton" style={{ width: "32%", height: 32, marginBottom: 10 }} />
              <div className="us-skeleton" style={{ width: "65%", height: 12 }} />
            </div>
            <div className="us-skeleton" style={{ width: 46, height: 46, borderRadius: 12 }} />
          </div>
        ))}
      </section>
    );
  }

  const totalUsers = users.length;
  const recentlyAdded = countRecentlyAddedUsers(users);
  const averageAge = getAverageAge(users);

  const cards = [
    {
      id: "total-users",
      label: "Total Users",
      value: totalUsers,
      subtitle: totalUsers === 1 ? "1 registered member" : "Registered in directory",
      iconClass: "bi-people",
      iconVariant: "",
    },
    {
      id: "recently-added",
      label: "Recently Added",
      value: recentlyAdded,
      subtitle: "Added in the last 7 days",
      iconClass: "bi-person-plus",
      iconVariant: "is-success",
    },
    {
      id: "user-records",
      label: "User Records",
      value: hasActiveSearch ? filteredCount : totalUsers,
      subtitle: hasActiveSearch
        ? `Matching search out of ${totalUsers}`
        : averageAge !== null
          ? `Average age: ${averageAge} years`
          : "No user records stored yet",
      iconClass: "bi-journal-text",
      iconVariant: "",
    },
  ];

  return (
    <section className="us-stats-grid" aria-label="Directory statistics">
      {cards.map((card) => (
        <article key={card.id} className="us-stat-card">
          <div>
            <p className="us-stat-label">{card.label}</p>
            <p className="us-stat-value">{card.value}</p>
            <p className="us-stat-sub">{card.subtitle}</p>
          </div>
          <div className={`us-stat-icon ${card.iconVariant}`} aria-hidden="true">
            <i className={`bi ${card.iconClass}`} />
          </div>
        </article>
      ))}
    </section>
  );
}

export default StatsCards;
