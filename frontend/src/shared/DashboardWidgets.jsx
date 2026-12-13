import { formatIST, titleCase } from "./DashboardUtils"

export function DashboardHeader({ eyebrow, title, description, user, action }) {
  return (
    <section className="mqd-dashboard-header">
      <div>
        <p className="mqd-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <small>
          {user.role.toUpperCase()}{" "}
          {user.department ? `· ${user.department.toUpperCase()}` : ""}
        </small>
      </div>
      {action}
    </section>
  )
}

export function StatGrid({ items, loading }) {
  return (
    <div className="mqd-dashboard-stats">
      {items.map(([label, value, tone]) => (
        <article
          className={`mqd-dashboard-stat ${tone ? `mqd-dashboard-stat--${tone}` : ""}`}
          key={label}
        >
          <span>{label}</span>
          <strong>{loading ? "…" : (value ?? "Unavailable")}</strong>
        </article>
      ))}
    </div>
  )
}

export function MetricPanel({ title, items }) {
  return (
    <article className="mqd-dashboard-panel">
      <h2>{title}</h2>
      {items.map(([label, value]) => (
        <div className="mqd-metric-row" key={label}>
          <span>{label}</span>
          <strong>{value ?? "Unavailable"}</strong>
        </div>
      ))}
    </article>
  )
}

export function DistributionBars({ title, items }) {
  const maximum = Math.max(...items.map(([, value]) => value), 1)
  return (
    <article className="mqd-dashboard-panel">
      <h2>{title}</h2>
      {items.map(([label, value]) => (
        <div className="mqd-bar-row" key={label}>
          <div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
          <i>
            <em style={{ width: `${Math.round((value / maximum) * 100)}%` }} />
          </i>
        </div>
      ))}
    </article>
  )
}

export function RecentQueries({
  queries = [],
  loading,
  emptyText = "No accessible queries yet.",
}) {
  return (
    <article className="mqd-dashboard-panel">
      <div className="mqd-panel-heading">
        <h2>Recent queries</h2>
        <span>Newest first</span>
      </div>
      {loading ? (
        <p className="mqd-dashboard-muted">Loading queries…</p>
      ) : !queries.length ? (
        <p className="mqd-dashboard-muted">{emptyText}</p>
      ) : (
        <div className="mqd-recent-list">
          {queries.slice(0, 5).map((query) => (
            <div className="mqd-recent-query" key={query.id}>
              <div>
                <strong>{query.tracking_id || `Query #${query.id}`}</strong>
                <span>{query.subject || "Private HOD query"}</span>
                <small>
                  {titleCase(query.category)} · {titleCase(query.priority)} ·{" "}
                  {formatIST(query.createdAt)}
                </small>
              </div>
              <span
                className={`mqd-dashboard-badge mqd-dashboard-badge--${query.status}`}
              >
                {titleCase(query.status)}
              </span>
            </div>
          ))}
        </div>
      )}
    </article>
  )
}

export function DashboardError({ message }) {
  return message ? (
    <p className="mqd-dashboard-error" role="alert">
      {message}
    </p>
  ) : null
}
