import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import webService from "../services/WebService"
import { DashboardHeader } from "../shared/DashboardWidgets"
import { useToast } from "../shared/ToastProvider"
import { ConfirmDialog } from "../shared/ActionDialogs"
const departments = ["cs", "it", "ec", "me", "ce"]
export default function AdminUsers() {
  const user = useSelector((store) => store.userinfo.value)
  const [users, setUsers] = useState([])
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    department: "",
    active_status: "",
  })
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "cs",
    role: "faculty",
  })
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(null)
  const [actionPending, setActionPending] = useState(false)
  const { notify } = useToast()
  const load = useCallback(async () => {
    setLoading(true)
    const query = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value),
    )
    const result = await webService.getCallWithToken(
      `${webService.URLS.ADMIN_USERS}?${query}`,
      user.token,
    )
    if (result.status) setUsers(result.data || [])
    else notify(result.msg, "error", 7000)
    setLoading(false)
  }, [filters, notify, user.token])
  useEffect(() => {
    load()
  }, [load])
  const create = async (event) => {
    event.preventDefault()
    const result = await webService.postCallWithToken(
      webService.URLS.ADMIN_USERS,
      form,
      user.token,
    )
    notify(result.msg, result.status ? "success" : "error")
    if (result.status) {
      setForm({
        name: "",
        email: "",
        password: "",
        department: "cs",
        role: "faculty",
      })
      load()
    }
  }
  const toggle = (item) => {
    if (item.id !== user.id) setConfirming(item)
  }
  const confirmToggle = async () => {
    if (!confirming) return
    setActionPending(true)
    const result = await webService.patchCallWithToken(
      webService.URLS.ADMIN_USER(confirming.id),
      { active_status: !confirming.active_status },
      user.token,
    )
    setActionPending(false)
    setConfirming(null)
    notify(result.msg, result.status ? "success" : "error")
    if (result.status) load()
  }
  return (
    <div className="mqd-module-page">
      <DashboardHeader
        eyebrow="Account administration"
        title="User management"
        description="Manage faculty and HOD accounts without exposing authentication data."
        user={user}
        action={
          <Link className="mqd-button mqd-button--secondary" to="/admin/home">
            Dashboard
          </Link>
        }
      />
      <form
        className="mqd-form-card mqd-form-card--wide mqd-feature-form"
        onSubmit={create}
      >
        <h2>Create faculty or HOD account</h2>
        <div className="mqd-form-grid">
          <div className="mqd-form-field">
            <label>Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="mqd-form-field">
            <label>Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="mqd-form-field">
            <label>Temporary password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="mqd-form-field">
            <label>Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="faculty">Faculty</option>
              <option value="hod">HOD</option>
            </select>
          </div>
          <div className="mqd-form-field">
            <label>Department</label>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            >
              {departments.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
        <button className="mqd-button mqd-button--primary">
          Create account
        </button>
      </form>
      <div className="mqd-filter-bar">
        <input
          placeholder="Search name or email"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
        >
          <option value="">All roles</option>
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
          <option value="hod">HOD</option>
          <option value="admin">Admin</option>
        </select>
        <select
          value={filters.department}
          onChange={(e) =>
            setFilters({ ...filters, department: e.target.value })
          }
        >
          <option value="">All departments</option>
          {departments.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          value={filters.active_status}
          onChange={(e) =>
            setFilters({ ...filters, active_status: e.target.value })
          }
        >
          <option value="">All account states</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>
      {loading ? (
        <p>Loading users…</p>
      ) : !users.length ? (
        <p className="mqd-empty-state">No users match these filters.</p>
      ) : (
        <div className="mqd-user-list">
          {users.map((item) => (
            <article className="mqd-user-card" key={item.id}>
              <div>
                <h3>{item.name}</h3>
                <p>{item.email}</p>
                <small>
                  {item.role.toUpperCase()} · {item.department.toUpperCase()}
                </small>
              </div>
              <div>
                <span
                  className={`mqd-status-chip ${item.active_status ? "mqd-status-chip--active" : "mqd-status-chip--inactive"}`}
                >
                  {item.active_status ? "Active" : "Inactive"}
                </span>
                <button
                  className="mqd-button mqd-button--secondary"
                  disabled={item.id === user.id}
                  onClick={() => toggle(item)}
                >
                  {item.active_status ? "Deactivate" : "Activate"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {confirming && (
        <ConfirmDialog
          title={`${confirming.active_status ? "Deactivate" : "Activate"} account`}
          message={`${confirming.active_status ? "Deactivate" : "Activate"} ${confirming.name}'s account?`}
          confirmLabel={confirming.active_status ? "Deactivate" : "Activate"}
          destructive={confirming.active_status}
          pending={actionPending}
          onConfirm={confirmToggle}
          onClose={() => setConfirming(null)}
        />
      )}
    </div>
  )
}
