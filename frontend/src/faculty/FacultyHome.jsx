import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import webService from "../services/WebService"
import AnnouncementPreview from "../shared/AnnouncementPreview"
import {
  DashboardError,
  DashboardHeader,
  MetricPanel,
  RecentQueries,
  StatGrid,
} from "../shared/DashboardWidgets"
import { formatDuration, formatIST } from "../shared/DashboardUtils"

const initial = {
  students: 0,
  total: 0,
  totalQueries: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  closed: 0,
  escalated: 0,
  overdue: 0,
  averageFirstResponseMs: 0,
  averageResolutionMs: 0,
  oldestPending: null,
}
export default function FacultyHome() {
  const user = useSelector((store) => store.userinfo.value)
  const [data, setData] = useState(initial)
  const [queries, setQueries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    Promise.all([
      webService.getCallWithToken(
        webService.URLS.FACULTY_DASHBOARD,
        user.token,
      ),
      webService.getCallWithToken(webService.URLS.ALL_QUERIES, user.token),
    ])
      .then(([dashboard, queryResponse]) => {
        if (!active) return
        if (dashboard.status) setData(dashboard.data)
        else setError(dashboard.msg)
        if (queryResponse.status) setQueries(queryResponse.data || [])
      })
      .catch(
        () => active && setError("Unable to load the department dashboard."),
      )
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [user.token])
  const department = user.department
    ? user.department.toUpperCase()
    : "your department"
  return (
    <div className="mqd-dashboard-page">
      <DashboardHeader
        eyebrow="Faculty workspace"
        title={`Welcome, ${user.name}`}
        description={`Manage accessible queries and support students in ${department}.`}
        user={user}
        action={
          <Link
            className="mqd-button mqd-button--primary"
            to="/faculty/queries"
          >
            Manage queries
          </Link>
        }
      />
      <DashboardError message={error} />
      <StatGrid
        loading={loading}
        items={[
          ["Students", data.students],
          ["Accessible queries", data.totalQueries ?? data.total],
          ["Open", data.open, "warning"],
          ["In progress", data.inProgress],
          ["Resolved", data.resolved, "success"],
        ]}
      />
      <div className="mqd-dashboard-grid">
        <RecentQueries queries={queries} loading={loading} />
        <MetricPanel
          title="Response overview"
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
      </div>
      <div className="mqd-dashboard-grid">
        <AnnouncementPreview token={user.token} />
      </div>
      <div className="mqd-dashboard-actions">
        <Link
          className="mqd-button mqd-button--secondary"
          to="/faculty/queries"
        >
          Open query management
        </Link>
        <Link className="mqd-button mqd-button--secondary" to="/faculty/msg">
          Publish announcement
        </Link>
      </div>
    </div>
  )
}
