import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import webService from "../services/WebService";
import AnnouncementPreview from "../shared/AnnouncementPreview";
import {
  DashboardError,
  DashboardHeader,
  DistributionBars,
  MetricPanel,
  RecentQueries,
  StatGrid,
} from "../shared/DashboardWidgets";
import { formatDuration, formatIST } from "../shared/DashboardUtils";

const initial = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  closed: 0,
  escalated: 0,
  overdue: 0,
  averageFirstResponseMs: 0,
  averageResolutionMs: 0,
  oldestPending: null,
};
export default function StudentHome() {
  const user = useSelector((store) => store.userinfo.value);
  const [data, setData] = useState(initial);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([
      webService.getCallWithToken(
        webService.URLS.STUDENT_DASHBOARD,
        user.token,
      ),
      webService.getCallWithToken(webService.URLS.STUD_QUERIES, user.token),
    ])
      .then(([dashboard, queryResponse]) => {
        if (!active) return;
        if (dashboard.status) setData(dashboard.data);
        else setError(dashboard.msg);
        if (queryResponse.status) setQueries(queryResponse.data || []);
      })
      .catch(() => active && setError("Unable to load your dashboard."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user.token]);
  const statusCounts = ["open", "in_progress", "resolved", "closed"].map(
    (status) => [
      status.replace("_", " "),
      queries.filter((query) => query.status === status).length,
    ],
  );
  return (
    <div className="mqd-dashboard-page">
      <DashboardHeader
        eyebrow="Student workspace"
        title={`Welcome, ${user.name}`}
        description="Track your academic queries, responses, and resolution progress in one place."
        user={user}
        action={
          <Link
            className="mqd-button mqd-button--primary"
            to="/student/queries"
          >
            Raise New Query
          </Link>
        }
      />
      <DashboardError message={error} />
      <StatGrid
        loading={loading}
        items={[
          ["Total queries", data.total],
          ["Open", data.open, "warning"],
          ["In progress", data.inProgress],
          ["Resolved", data.resolved, "success"],
          ["Closed", data.closed],
        ]}
      />
      <div className="mqd-dashboard-grid">
        <RecentQueries queries={queries} loading={loading} />
        <DistributionBars title="Status distribution" items={statusCounts} />
      </div>
      <div className="mqd-dashboard-grid">
        <MetricPanel
          title="Your query health"
          items={[
            ["Escalated queries", data.escalated],
            ["Overdue queries", data.overdue],
            [
              "Average first response",
              formatDuration(data.averageFirstResponseMs),
            ],
            ["Average resolution", formatDuration(data.averageResolutionMs)],
            [
              "Oldest pending",
              data.oldestPending
                ? formatIST(data.oldestPending.createdAt)
                : "None",
            ],
          ]}
        />
        <AnnouncementPreview token={user.token} />
      </div>
      <div className="mqd-dashboard-actions">
        <Link
          className="mqd-button mqd-button--secondary"
          to="/student/queries"
        >
          View query history
        </Link>
        <Link className="mqd-button mqd-button--secondary" to="/student/msg">
          View announcements
        </Link>
      </div>
    </div>
  );
}
