import { useEffect, useState } from "react"
import webService from "../services/WebService"
import { formatIST } from "./DashboardUtils"

export default function AnnouncementPreview({ token }) {
  const [items, setItems] = useState([])
  useEffect(() => {
    let active = true
    webService
      .getCallWithToken(webService.URLS.ANNOUNCEMENTS, token)
      .then((result) => {
        if (active && result.status) setItems(result.data.slice(0, 3))
      })
    return () => {
      active = false
    }
  }, [token])
  return (
    <article className="mqd-dashboard-panel">
      <div className="mqd-panel-heading">
        <h2>Recent announcements</h2>
        <span>Latest updates</span>
      </div>
      {items.length ? (
        items.map((item) => (
          <div className="mqd-metric-row" key={item.id}>
            <span>
              <strong>
                {item.pinned ? "📌 " : ""}
                {`"${item.title}" `}
              </strong>
              <small>
                {item.publisher?.name || "Publisher"} ·{" "}
                {item.publisher?.designation || item.publisher?.role || ""} ·{" "}
                {item.publicationTimeIST || formatIST(item.createdAt)}
              </small>
            </span>
            <strong>
              {item.audience === "institute" ? "Institute" : "Department"}
            </strong>
          </div>
        ))
      ) : (
        <p className="mqd-dashboard-muted">No announcements available.</p>
      )}
    </article>
  )
}
