import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import webService from "../services/WebService"
import { formatIST } from "./DashboardUtils"

export default function NotificationBell({ token }) {
  const [count, setCount] = useState(0)
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const wrapperRef = useRef(null)
  const role = useSelector((store) => store.userinfo.value.role)
  useEffect(() => { let active = true; webService.getCallWithToken(webService.URLS.NOTIFICATION_COUNT, token).then((result) => active && result.status && setCount(result.data.count)); return () => { active = false } }, [token])
  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => { const closeOutside = (event) => { if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setOpen(false) }; const closeEscape = (event) => event.key === "Escape" && setOpen(false); document.addEventListener("pointerdown", closeOutside); document.addEventListener("keydown", closeEscape); return () => { document.removeEventListener("pointerdown", closeOutside); document.removeEventListener("keydown", closeEscape) } }, [])
  const show = async () => { setOpen(!open); if (!open) { setLoading(true); const result = await webService.getCallWithToken(webService.URLS.NOTIFICATIONS, token); if (result.status) setItems((result.data || []).slice(0, 10)); setLoading(false) } }
  const targetFor = (item) => item.query_id ? `/${role}/queries` : item.announcement_id ? `/${role}/msg` : item.registration_request_id ? `/${role}/registration-requests` : null
  const read = async (item) => { if (!item.is_read) { const result = await webService.patchCallWithToken(webService.URLS.NOTIFICATION_READ(item.id), {}, token); if (result.status) { setCount((value) => Math.max(0, value - 1)); setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, is_read: true } : entry)) } } const target = targetFor(item); if (target) navigate(target) }
  const readAll = async () => { const result = await webService.patchCallWithToken(webService.URLS.NOTIFICATIONS_READ_ALL, {}, token); if (result.status) { setCount(0); setItems((current) => current.map((item) => ({ ...item, is_read: true }))) } }
  return <span className="mqd-notification-wrap" ref={wrapperRef}><button className="mqd-notification-button" onClick={show} aria-label={`Notifications${count ? `, ${count} unread` : ""}`} title="Notifications"><span aria-hidden="true">♢</span>{count > 0 && <b>{count}</b>}</button>{open && <div className="mqd-notification-panel"><div className="mqd-panel-heading"><strong>Notifications</strong>{items.some((item) => !item.is_read) && <button onClick={readAll}>Mark all read</button>}</div>{loading ? <p>Loading…</p> : !items.length ? <p className="mqd-dashboard-muted">No notifications.</p> : items.map((item) => <button className={`mqd-notification-item ${item.is_read ? "is-read" : "is-unread"}`} key={item.id} onClick={() => read(item)}><strong>{item.type?.replaceAll("_", " ") || "Update"}</strong><span>{item.message}</span><small>{formatIST(item.createdAt)}</small></button>)}</div>}</span>
}
