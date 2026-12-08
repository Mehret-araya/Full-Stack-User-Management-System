/**
 * @fileoverview Statistics KPI cards component.
 * Displays real-time metrics derived strictly from backend user records:
 * Total Users, Recently Added (last 7 days), and User Records.
 */

/**
 * `StatsCards` component.
 *
 * @param {Object} props - Component properties.
 * @param {Object} props.analytics - Analytics payload from the backend API.
 * @param {boolean} props.loading - Shows shimmer skeleton placeholders while loading.
 * @returns {JSX.Element} Responsive 3-column grid of KPI cards.
 */
function StatsCards({ analytics, loading }) {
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

  const cards = [
    {
      id: "total-users",
      label: "Total Users",
      value: analytics.totalUsers.toLocaleString(),
      subtitle: analytics.totalUsers === 1 ? "1 registered member" : "Registered in directory",
      iconClass: "bi-people",
      iconVariant: "",
    },
    {
      id: "new-this-month",
      label: "New This Month",
      value: analytics.newUsersThisMonth.toLocaleString(),
      subtitle: "Registrations this month",
      iconClass: "bi-person-plus",
      iconVariant: "is-success",
    },
    {
      id: "average-age",
      label: "Average Age",
      value: analytics.averageAge === null ? "—" : `${analytics.averageAge}`,
      subtitle: analytics.averageAge === null ? "No age data available" : "Years across all users",
      iconClass: "bi-hourglass-split",
      iconVariant: "",
    },
  ];

  return (
    <section className="us-stats-grid" aria-label="User analytics summary">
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
