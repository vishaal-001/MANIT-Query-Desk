import { useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import logo from "./assets/assets/images/manit_logo.png"
import { remUserData } from "./reduxconfig/UserSlice"
import NotificationBell from "./shared/NotificationBell"

const links = {
  student: [["Dashboard", "home"], ["My queries", "queries"], ["Documents", "docs"], ["Announcements", "msg"]],
  faculty: [["Dashboard", "home"], ["Department queries", "queries"], ["Documents", "docs"], ["Announcements", "msg"]],
  hod: [["Dashboard", "home"], ["Department queries", "queries"], ["Registration requests", "registration-requests"], ["Documents", "docs"], ["Announcements", "msg"]],
  admin: [["Dashboard", "home"], ["Users", "users"], ["All queries", "queries"], ["Registration requests", "registration-requests"], ["Documents", "docs"], ["Announcements", "msg"]],
}

export default function Menu() {
  const user = useSelector((store) => store.userinfo.value)
  return user.islogin ? <AuthMenu user={user} /> : <PublicMenu />
}

function AuthMenu({ user }) {
  const [collapsed, setCollapsed] = useState(false); const [mobileOpen, setMobileOpen] = useState(false); const dispatch = useDispatch(); const navigate = useNavigate()
  const logout = () => { dispatch(remUserData()); navigate("/login") }
  return <div className={`mqd-shell ${collapsed ? "mqd-shell--collapsed" : ""} ${mobileOpen ? "mqd-shell--mobile-open" : ""}`}>
    <aside className="mqd-sidebar"><div className="mqd-brand"><img src={logo} alt="MANIT logo" /><span><strong>MANIT Query Desk</strong><small>Academic Query Portal</small></span></div><button className="mqd-sidebar-toggle" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">{collapsed ? ">" : "<"}</button><nav className="mqd-sidebar-nav" aria-label="Role navigation">{links[user.role].map(([label, path]) => <NavLink key={path} to={`/${user.role}/${path}`} onClick={() => setMobileOpen(false)} className={({ isActive }) => `mqd-nav-link${isActive ? " mqd-nav-link--active" : ""}`}><span className="mqd-nav-mark" />{label}</NavLink>)}</nav><button className="mqd-logout" onClick={logout}><span aria-hidden="true">&#8594;</span> Logout</button></aside>
    <header className="mqd-topbar"><button className="mqd-mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open navigation"><span className="mqd-hamburger" /></button><div><strong className="mqd-topbar-title">Maulana Azad National Institute of Technology, Bhopal</strong><small>Academic Query and Grievance Management System</small></div><div className="mqd-topbar-actions"><NotificationBell token={user.token} /><div className="mqd-profile"><span className="mqd-avatar">{user.name?.charAt(0)?.toUpperCase() || "U"}</span><span><strong>{user.name}</strong><small>{user.role}</small></span></div></div></header>
  </div>
}

function PublicMenu() { return <header className="mqd-public-header"><Link to="/" className="mqd-public-brand"><img src={logo} alt="MANIT logo" /><span><strong>MANIT Query Desk</strong><small>Academic Query and Grievance Management System</small></span></Link><nav><NavLink to="/">Home</NavLink><NavLink to="/about">About</NavLink><NavLink to="/contact">Contact</NavLink><NavLink to="/register">Create Account</NavLink><NavLink to="/login" className="mqd-public-login">Login</NavLink></nav></header> }
