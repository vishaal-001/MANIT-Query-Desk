import { useEffect, useState } from "react"
import webService from "../services/WebService"

export default function DocumentPreview({ token }) {
  const [items, setItems] = useState([]); const [error, setError] = useState("")
  useEffect(() => { let active = true; webService.getCallWithToken(webService.URLS.DOCUMENTS, token).then((result) => { if (!active) return; if (result.status) setItems((result.data || []).slice(0, 3)); else setError(result.msg) }); return () => { active = false } }, [token])
  return <article className="mqd-dashboard-panel"><h2>Recent department documents</h2>{error ? <p className="mqd-dashboard-error">{error}</p> : !items.length ? <p className="mqd-dashboard-muted">No documents available.</p> : items.map((item) => <div className="mqd-metric-row" key={item.id}><span>{item.title || item.filename || "Academic document"}</span><strong>{item.category || "Academic"}</strong></div>)}</article>
}
