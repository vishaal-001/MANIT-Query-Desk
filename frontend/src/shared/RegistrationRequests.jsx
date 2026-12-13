import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import webService from "../services/WebService"
import { DashboardHeader } from "./DashboardWidgets"
import { formatIST } from "./DashboardUtils"
import { ConfirmDialog, TextInputDialog } from "./ActionDialogs"
import { useToast } from "./ToastProvider"

export default function RegistrationRequests() {
  const user = useSelector((store) => store.userinfo.value)
  const [items, setItems] = useState([])
  const [filters, setFilters] = useState({ search: "", status: "pending_approval", role: "" })
  const [pending, setPending] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [decisionTarget, setDecisionTarget] = useState(null)
  const [decisionValue, setDecisionValue] = useState("")
  const [decisionPending, setDecisionPending] = useState(false)
  const { notify } = useToast()

  const load = useCallback(async () => {
    setLoading(true)
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value))
    const [result, count] = await Promise.all([
      webService.getCallWithToken(`${webService.URLS.REGISTRATION_REQUESTS}?${query}`, user.token),
      webService.getCallWithToken(webService.URLS.REGISTRATION_PENDING_COUNT, user.token),
    ])
    if (result.status) {
      setItems(result.data || [])
      setLoadError("")
    } else setLoadError(result.msg)
    if (count.status) setPending(count.data?.count || 0)
    setLoading(false)
  }, [filters, user.token])

  useEffect(() => {
    load()
  }, [load])

  const openDecision = (item, value) => {
    setDecisionTarget(item)
    setDecisionValue(value)
  }

  const submitDecision = async (reason = "") => {
    if (!decisionTarget || !decisionValue) return
    setDecisionPending(true)
    const response = await webService.patchCallWithToken(
      webService.URLS.REGISTRATION_DECISION(decisionTarget.id),
      { decision: decisionValue, reason },
      user.token,
    )
    setDecisionPending(false)
    setDecisionTarget(null)
    setDecisionValue("")
    notify(response.msg, response.status ? "success" : "error")
    if (response.status) load()
  }

  const closeDecision = () => {
    if (!decisionPending) {
      setDecisionTarget(null)
      setDecisionValue("")
    }
  }

  return (
    <div className="mqd-module-page">
      <DashboardHeader eyebrow="Account approvals" title="Registration requests" description={user.role === "hod" ? "Review faculty requests from your department." : "Review faculty and HOD requests across the institute."} user={user} action={<Link className="mqd-button mqd-button--secondary" to={`/${user.role}/home`}>Dashboard</Link>} />
      <div className="mqd-dashboard-stats"><article className="mqd-dashboard-stat mqd-dashboard-stat--warning"><span>Pending requests</span><strong>{pending}</strong></article></div>
      {loadError && <div className="mqd-load-error"><p>{loadError}</p><button className="mqd-button mqd-button--secondary" onClick={load}>Retry</button></div>}
      <div className="mqd-filter-bar">
        <input placeholder="Search name, email, or employee ID" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All statuses</option><option value="pending_approval">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
        {user.role === "admin" && <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}><option value="">All roles</option><option value="faculty">Faculty</option><option value="hod">HOD</option></select>}
      </div>
      {loading ? <p>Loading requests…</p> : !items.length ? <p className="mqd-empty-state">No registration requests found.</p> : <div className="mqd-request-list">{items.map((item) => <article className="mqd-request-card" key={item.id}><div><span className="mqd-status-chip">{item.registration_status.replace("_", " ")}</span><h3>{item.name}</h3><p>{item.email} · {item.role.toUpperCase()}</p><p>{item.department.toUpperCase()} · {item.employee_id || "—"} · {item.designation || "—"}</p><small>Submitted {formatIST(item.registration_requested_at)}</small>{item.rejection_reason && <p className="mqd-form-message mqd-form-message--error">Reason: {item.rejection_reason}</p>}</div>{item.registration_status === "pending_approval" && <div className="mqd-request-actions"><button className="mqd-button mqd-button--primary" onClick={() => openDecision(item, "approved")}>Approve</button><button className="mqd-button mqd-button--secondary" onClick={() => openDecision(item, "rejected")}>Reject</button></div>}</article>)}</div>}
      {decisionTarget && decisionValue === "approved" && <ConfirmDialog title="Approve registration request" message={`Approve ${decisionTarget.name}'s request?`} confirmLabel="Approve" pending={decisionPending} onConfirm={() => submitDecision()} onClose={closeDecision} />}
      {decisionTarget && decisionValue === "rejected" && <TextInputDialog title="Reject registration request" label="Rejection reason" placeholder="Explain why this request is being rejected" confirmLabel="Reject request" destructive pending={decisionPending} onConfirm={submitDecision} onClose={closeDecision} />}
    </div>
  )
}
