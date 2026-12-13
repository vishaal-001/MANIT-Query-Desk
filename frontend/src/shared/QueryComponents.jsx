import { useState } from "react";
import { useSelector } from "react-redux";
import { formatIST, formatDuration, titleCase } from "./DashboardUtils";
import {
  categories,
  priorities,
  sorts,
  statuses,
  types,
} from "./QueryConstants";
import QueryDetailsModal from "./QueryDetailsModal";
import { useToast } from "./ToastProvider";

export function QueryFilters({
  filters,
  setFilters,
  admin = false,
  showStudent = false,
  onClear,
}) {
  return (
    <div className="mqd-query-filters">
      <input
        aria-label="Search queries"
        placeholder="Search tracking ID, subject, or description"
        value={filters.search}
        onChange={(event) =>
          setFilters({ ...filters, search: event.target.value })
        }
      />
      {showStudent && (
        <input
          aria-label="Student"
          placeholder="Student name or email"
          value={filters.student}
          onChange={(event) =>
            setFilters({ ...filters, student: event.target.value })
          }
        />
      )}
      <select
        aria-label="Status"
        value={filters.status}
        onChange={(event) =>
          setFilters({ ...filters, status: event.target.value })
        }
      >
        {statuses.map((value) => (
          <option key={value} value={value}>
            {value ? titleCase(value) : "All statuses"}
          </option>
        ))}
      </select>
      <select
        aria-label="Category"
        value={filters.category}
        onChange={(event) =>
          setFilters({ ...filters, category: event.target.value })
        }
      >
        {categories.map((value) => (
          <option key={value} value={value}>
            {value ? titleCase(value) : "All categories"}
          </option>
        ))}
      </select>
      <select
        aria-label="Priority"
        value={filters.priority}
        onChange={(event) =>
          setFilters({ ...filters, priority: event.target.value })
        }
      >
        {priorities.map((value) => (
          <option key={value} value={value}>
            {value ? titleCase(value) : "All priorities"}
          </option>
        ))}
      </select>
      <select
        aria-label="Routing type"
        value={filters.query_type}
        onChange={(event) =>
          setFilters({ ...filters, query_type: event.target.value })
        }
      >
        {types.map((value) => (
          <option key={value} value={value}>
            {value ? titleCase(value) : "All routing types"}
          </option>
        ))}
      </select>
      <select
        aria-label="Escalation"
        value={filters.escalated}
        onChange={(event) =>
          setFilters({ ...filters, escalated: event.target.value })
        }
      >
        <option value="">All escalation</option>
        <option value="true">Escalated</option>
        <option value="false">Not escalated</option>
      </select>
      {admin && (
        <select
          aria-label="Department"
          value={filters.department}
          onChange={(event) =>
            setFilters({ ...filters, department: event.target.value })
          }
        >
          <option value="">All departments</option>
          {["cs", "it", "ec", "me", "ce"].map((value) => (
            <option key={value} value={value}>
              {value.toUpperCase()}
            </option>
          ))}
        </select>
      )}
      <select
        aria-label="Sort order"
        value={filters.sort}
        onChange={(event) =>
          setFilters({ ...filters, sort: event.target.value })
        }
      >
        {sorts.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="mqd-button mqd-button--secondary"
        onClick={onClear}
      >
        Clear
      </button>
    </div>
  );
}

export function QueryList({
  queries,
  loading,
  role,
  token,
  onReload,
  onEdit,
  onDelete,
}) {
  const user = useSelector((store) => store.userinfo.value);
  const [selected, setSelected] = useState(null);
  const { notify } = useToast();
  const refresh = async () => {
    await onReload();
    setSelected(null);
  };

  return (
    <>
      <div className="mqd-query-list">
        {loading ? (
          <p className="mqd-dashboard-muted">Loading…</p>
        ) : !queries.length ? (
          <p className="mqd-empty-state">
            No queries match the selected filters.
          </p>
        ) : (
          queries.map((query) => (
            <QueryCard
              key={query.id}
              query={query}
              role={role}
              onView={() => setSelected(query)}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
      {selected && (
        <QueryDetailsModal
          query={selected}
          user={user}
          role={role}
          token={token}
          onClose={() => setSelected(null)}
          onReload={refresh}
          onMessage={(message) => notify(message, "error", 7000)}
        />
      )}
    </>
  );
}

function QueryCard({ query, role, onView, onEdit, onDelete }) {
  const preview = query.query_text || "Confidential query content";
  const canEdit = role === "student" && query.status === "open";

  return (
    <article className="mqd-query-card">
      <div className="mqd-query-card-main">
        <div className="mqd-query-card-heading">
          <div className="mqd-query-card-title">
            <strong>{query.tracking_id || "Query #" + query.id}</strong>
            <h2>{query.subject || "Private HOD query"}</h2>
          </div>
          <span
            className={
              "mqd-dashboard-badge mqd-dashboard-badge--" + query.status
            }
          >
            {titleCase(query.status)}
          </span>
        </div>
        <p className="mqd-query-preview">{preview}</p>
        <div className="mqd-query-meta">
          <span>{titleCase(query.category)}</span>
          <span>{titleCase(query.query_type)}</span>
          <span>{titleCase(query.priority)}</span>
          {query.targetFaculty?.name && (
            <span>Assigned: {query.targetFaculty.name}</span>
          )}
          {query.escalated && (
            <span className="mqd-query-escalated">Escalated</span>
          )}
        </div>
      </div>
      <div className="mqd-query-card-side">
        <div className="mqd-query-card-times">
          <small>
            Submitted <strong>{formatIST(query.createdAt)}</strong>
          </small>
          <small>
            Updated <strong>{formatIST(query.updatedAt)}</strong>
          </small>
          <small>
            Pending <strong>{formatDuration(query.pendingDurationMs)}</strong>
          </small>
        </div>
        <div className="mqd-query-card-actions">
          <button
            className="mqd-button mqd-button--primary"
            type="button"
            onClick={onView}
            aria-label={`View details for ${query.tracking_id || query.subject}`}
          >
            View details
          </button>
          {canEdit && (
            <button
              className="mqd-button mqd-button--secondary"
              type="button"
              onClick={() => onEdit(query)}
            >
              Edit
            </button>
          )}
          {canEdit && (
            <button
              className="mqd-button mqd-button--danger"
              type="button"
              onClick={() => onDelete(query.id)}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
