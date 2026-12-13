import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import webService from "../services/WebService"
import { DashboardHeader } from "./DashboardWidgets"
import { formatIST } from "./DashboardUtils"
import Modal from "./Modal"
import { ConfirmDialog } from "./ActionDialogs"
import { useToast } from "./ToastProvider"

const departments = ["cs", "it", "ec", "me", "ce"]

function EditAnnouncementModal({ item, user, token, onClose, onSaved }) {
  const { notify } = useToast()
  const [form, setForm] = useState({
    title: item.title || "",
    message: item.message || "",
    audience: item.audience || "department",
    department: item.department || user.department || "",
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const save = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.message.trim()) {
      setError("Title and content are required.")
      return
    }
    setSaving(true)
    const result = await webService.patchCallWithToken(
      webService.URLS.ANNOUNCEMENT(item.id),
      form,
      token,
    )
    setSaving(false)
    if (result.status) {
      onSaved()
    } else {
      const message = result.msg || "Announcement could not be updated."
      setError(message)
      notify(message, "error", 7000)
    }
  }

  return (
    <Modal
      title="Edit Announcement"
      labelledBy="edit-announcement-title"
      onClose={saving ? () => {} : onClose}
    >
      <form onSubmit={save}>
        <div className="mqd-form-grid">
          <div className="mqd-form-field">
            <label htmlFor="edit-announcement-title-input">Title</label>
            <input
              id="edit-announcement-title-input"
              required
              maxLength={150}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
          </div>
          <div className="mqd-form-field">
            <label htmlFor="edit-announcement-audience">Audience</label>
            <select
              id="edit-announcement-audience"
              value={form.audience}
              onChange={(event) => setForm({ ...form, audience: event.target.value })}
            >
              <option value="department">Department</option>
              {user.role === "admin" && <option value="institute">Institute-wide</option>}
            </select>
          </div>
          {user.role === "admin" && form.audience === "department" && (
            <div className="mqd-form-field">
              <label htmlFor="edit-announcement-department">Department</label>
              <select
                id="edit-announcement-department"
                value={form.department}
                onChange={(event) => setForm({ ...form, department: event.target.value })}
              >
                {departments.map((value) => (
                  <option key={value} value={value}>{value.toUpperCase()}</option>
                ))}
              </select>
            </div>
          )}
          <div className="mqd-form-field mqd-query-description-field">
            <label htmlFor="edit-announcement-message">Content</label>
            <textarea
              id="edit-announcement-message"
              required
              maxLength={5000}
              rows="6"
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
            />
          </div>
        </div>
        {error && <p className="mqd-form-message mqd-form-message--error" role="alert">{error}</p>}
        <div className="mqd-dialog-actions">
          <button type="button" className="mqd-button mqd-button--secondary" disabled={saving} onClick={onClose}>Cancel</button>
          <button className="mqd-button mqd-button--primary" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function AnnouncementBoard() {
  const user = useSelector((store) => store.userinfo.value)
  const { notify } = useToast()
  const canPublish = ["faculty", "hod", "admin"].includes(user.role)
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ title: "", message: "", audience: "department", department: user.department })
  const [filters, setFilters] = useState({ search: "", audience: "" })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value))
    const result = await webService.getCallWithToken(webService.URLS.ANNOUNCEMENTS + "?" + params, user.token)
    if (result.status) {
      setItems(result.data || [])
      setLoadError("")
    } else {
      setLoadError(result.msg || "Announcements could not be loaded.")
    }
    setLoading(false)
  }, [filters, user.token])

  useEffect(() => { load() }, [load])

  const publish = async (event) => {
    event.preventDefault()
    const result = await webService.postCallWithToken(webService.URLS.ANNOUNCEMENTS, form, user.token)
    notify(result.msg, result.status ? "success" : "error", result.status ? 4500 : 7000)
    if (result.status) {
      setForm({ title: "", message: "", audience: "department", department: user.department })
      load()
    }
  }

  const saveEdit = async () => {
    setEditing(null)
    notify("Announcement updated successfully", "success")
    await load()
  }

  const remove = async () => {
    const result = await webService.deleteCallWithToken(webService.URLS.ANNOUNCEMENT(removing.id), user.token)
    setRemoving(null)
    notify(result.msg, result.status ? "success" : "error")
    if (result.status) load()
  }

  const pin = async (item) => {
    const result = await webService.patchCallWithToken(
      webService.URLS.ANNOUNCEMENT(item.id) + "/pin",
      { pinned: !item.pinned },
      user.token,
    )
    notify(result.msg, result.status ? "success" : "error")
    if (result.status) load()
  }

  return (
    <div className="mqd-module-page">
      <DashboardHeader
        eyebrow="Announcements"
        title="Department updates"
        description="Read current announcements published for your authorized audience."
        user={user}
        action={<Link className="mqd-button mqd-button--secondary" to={`/${user.role}/home`}>Dashboard</Link>}
      />
      {canPublish && (
        <form className="mqd-form-card mqd-form-card--wide mqd-feature-form" onSubmit={publish}>
          <h2>Publish announcement</h2>
          <div className="mqd-form-grid">
            <div className="mqd-form-field">
              <label htmlFor="announcement-title">Title</label>
              <input id="announcement-title" required maxLength={150} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            </div>
            <div className="mqd-form-field">
              <label htmlFor="announcement-audience">Audience</label>
              <select id="announcement-audience" value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })}>
                <option value="department">Department</option>
                {user.role === "admin" && <option value="institute">Institute-wide</option>}
              </select>
            </div>
            {user.role === "admin" && form.audience === "department" && (
              <div className="mqd-form-field">
                <label htmlFor="announcement-department">Department</label>
                <select id="announcement-department" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
                  {departments.map((value) => <option key={value} value={value}>{value.toUpperCase()}</option>)}
                </select>
              </div>
            )}
            <div className="mqd-form-field mqd-query-description-field">
              <label htmlFor="announcement-message">Content</label>
              <textarea id="announcement-message" required maxLength={5000} rows="5" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
            </div>
          </div>
          <button className="mqd-button mqd-button--primary">Publish announcement</button>
        </form>
      )}
      <div className="mqd-filter-bar">
        <input aria-label="Search announcements" placeholder="Search announcements" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
        <select aria-label="Announcement audience" value={filters.audience} onChange={(event) => setFilters({ ...filters, audience: event.target.value })}>
          <option value="">All audiences</option>
          <option value="department">Department</option>
          <option value="institute">Institute-wide</option>
        </select>
      </div>
      {loadError ? (
        <div className="mqd-load-error" role="alert">
          <p>{loadError}</p>
          <button className="mqd-button mqd-button--secondary" onClick={load}>Retry</button>
        </div>
      ) : loading ? (
        <p>Loading announcements…</p>
      ) : !items.length ? (
        <p className="mqd-empty-state">No announcements available.</p>
      ) : (
        <div className="mqd-announcement-list">
          {items.map((item) => (
            <article className="mqd-feature-card" key={item.id}>
              <div className="mqd-panel-heading">
                <span className="mqd-status-chip">{item.pinned ? "Pinned" : item.audience === "institute" ? "Institute-wide" : "Department"}</span>
                <small>{formatIST(item.createdAt)}</small>
              </div>
              <h3>{item.title}</h3>
              <p>{item.message}</p>
              <small>{item.publisher?.name || "Publisher"} · {item.publisher?.designation || item.publisher?.role} · {item.publisher?.department?.toUpperCase() || "Institute"}</small>
              <div className="mqd-dashboard-actions">
                {canPublish && (user.role === "admin" || item.postby === user.id || user.role === "hod" && item.department === user.department) && (
                  <button className="mqd-button mqd-button--secondary" onClick={() => pin(item)}>{item.pinned ? "Unpin" : "Pin"}</button>
                )}
                {canPublish && (user.role === "admin" || item.postby === user.id) && (
                  <>
                    <button className="mqd-button mqd-button--secondary" onClick={() => setEditing(item)}>Edit</button>
                    <button className="mqd-button mqd-button--secondary" onClick={() => setRemoving(item)}>Remove</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {editing && <EditAnnouncementModal item={editing} user={user} token={user.token} onClose={() => setEditing(null)} onSaved={saveEdit} />}
      {removing && <ConfirmDialog title="Remove announcement?" message="This announcement will no longer be visible to authorized users." confirmLabel="Remove" destructive onConfirm={remove} onClose={() => setRemoving(null)} />}
    </div>
  )
}
