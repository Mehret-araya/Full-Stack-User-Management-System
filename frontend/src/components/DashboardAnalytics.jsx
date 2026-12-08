import StatsCards from "./StatsCards";
import { getAvatarColors, getInitials } from "../utils/userHelpers";

const monthFormatter = new Intl.DateTimeFormat(undefined, { month: "short" });
const dateFormatter = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });

function formatMonth(value) {
  const [year, month] = value.split("-").map(Number);
  return monthFormatter.format(new Date(Date.UTC(year, month - 1, 1, 12)));
}

function AnalyticsLoading() {
  return (
    <section className="us-analytics-loading" aria-label="Loading dashboard analytics" aria-busy="true">
      <StatsCards loading />
      <div className="us-analytics-grid">
        {["chart", "recent"].map((item) => (
          <div className="us-analytics-card" key={item}>
            <div className="us-skeleton" style={{ width: "42%", height: 18, marginBottom: 20 }} />
            <div className="us-skeleton" style={{ width: "100%", height: 220 }} />
          </div>
        ))}
      </div>
    </section>
  );
}

function DashboardAnalytics({ analytics, loading, error, onRetry }) {
  if (loading) return <AnalyticsLoading />;

  if (error) {
    return (
      <section className="us-analytics-error" role="alert">
        <i className="bi bi-exclamation-triangle" aria-hidden="true" />
        <div>
          <h2>Analytics unavailable</h2>
          <p>{error}</p>
        </div>
        <button className="us-btn-primary" type="button" onClick={onRetry}>
          <i className="bi bi-arrow-clockwise" aria-hidden="true" /> Try again
        </button>
      </section>
    );
  }

  const months = analytics.registrations;
  const maxCount = Math.max(1, ...months.map((item) => item.count));

  return (
    <section className="us-dashboard-analytics" aria-label="Dashboard analytics">
      <StatsCards analytics={analytics} />

      <div className="us-analytics-grid">
        <article className="us-analytics-card us-registration-card">
          <div className="us-analytics-card-heading">
            <div>
              <h2>Registration activity</h2>
              <p>New users over the last 12 months</p>
            </div>
            <span className="us-analytics-period">12 months</span>
          </div>
          {months.length === 0 ? (
            <p className="us-analytics-empty">Registration history is not available yet.</p>
          ) : (
            <div className="us-registration-chart" role="img" aria-label="Monthly user registrations for the last 12 months">
              <div className="us-chart-gridlines" aria-hidden="true"><span /><span /><span /><span /></div>
              <div className="us-chart-columns">
                {months.map((item) => (
                  <div className="us-chart-column" key={item.month}>
                    <span className="us-chart-count">{item.count || ""}</span>
                    <div className="us-chart-bar-track">
                      <div
                        className="us-chart-bar"
                        style={{ height: `${Math.max(3, (item.count / maxCount) * 100)}%` }}
                        title={`${item.count} registrations`}
                      />
                    </div>
                    <span className="us-chart-month">{formatMonth(item.month)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        <article className="us-analytics-card us-recent-card">
          <div className="us-analytics-card-heading">
            <div>
              <h2>Recent registrations</h2>
              <p>Latest members added</p>
            </div>
            <span className="us-recent-total">{analytics.recentUsers.length}</span>
          </div>
          {analytics.recentUsers.length === 0 ? (
            <p className="us-analytics-empty">Newly registered users will appear here.</p>
          ) : (
            <ul className="us-recent-list">
              {analytics.recentUsers.map((user) => {
                const avatar = getAvatarColors(user.name);
                return (
                  <li className="us-recent-user" key={user._id}>
                    <span className="us-avatar" style={{ backgroundColor: avatar.bg, color: avatar.color }} aria-hidden="true">
                      {getInitials(user.name)}
                    </span>
                    <span className="us-recent-user-info">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </span>
                    <time dateTime={user.createdAt}>
                      {user.createdAt ? dateFormatter.format(new Date(user.createdAt)) : "—"}
                    </time>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}

export default DashboardAnalytics;
