import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import logo from "./assets/assets/images/manit_logo.png";
import { remUserData } from "./reduxconfig/UserSlice";
import NotificationBell from "./shared/NotificationBell";

const links = {
  student: [
    ["Dashboard", "home", "⌂"],
    ["My queries", "queries", "▣"],
    ["Announcements", "msg", "⚑"],
  ],
  faculty: [
    ["Dashboard", "home", "⌂"],
    ["Department queries", "queries", "▣"],
    ["Announcements", "msg", "⚑"],
  ],
  hod: [
    ["Dashboard", "home", "⌂"],
    ["Department queries", "queries", "▣"],
    ["Registration requests", "registration-requests", "✓"],
    ["Announcements", "msg", "⚑"],
  ],
  admin: [
    ["Dashboard", "home", "⌂"],
    ["Users", "users", "♙"],
    ["All queries", "queries", "☷"],
    ["Registration requests", "registration-requests", "✓"],
    ["Announcements", "msg", "⚑"],
  ],
};

export default function Menu({ children }) {
  const user = useSelector((store) => store.userinfo.value);
  return user.islogin ? (
    <AuthMenu user={user}>{children}</AuthMenu>
  ) : (
    <>
      <PublicMenu />
      {children}
    </>
  );
}

function AuthMenu({ user, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const shellRef = useRef(null);

  useEffect(() => {
    const closeEscape = (event) =>
      event.key === "Escape" && setMobileOpen(false);
    const closeOutside = (event) => {
      if (
        mobileOpen &&
        shellRef.current &&
        !shellRef.current.contains(event.target)
      )
        setMobileOpen(false);
    };
    document.addEventListener("keydown", closeEscape);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("keydown", closeEscape);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const logout = () => {
    dispatch(remUserData());
    setMobileOpen(false);
    navigate("/login");
  };
  const roleLinks = links[user.role] || [];

  return (
    <div
      ref={shellRef}
      className={`mqd-shell ${collapsed ? "mqd-shell--collapsed" : ""} ${mobileOpen ? "mqd-shell--mobile-open" : ""}`}
    >
      <aside className="mqd-sidebar">
        <div className="mqd-brand">
          <img src={logo} alt="MANIT logo" />
          <span>
            <strong>MANIT Query Desk</strong>
            <small>Academic Query Portal</small>
          </span>
        </div>
        <button
          className="mqd-sidebar-toggle"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "›" : "‹"}
        </button>
        <nav className="mqd-sidebar-nav" aria-label="Role navigation">
          {roleLinks.map(([label, path, icon]) => (
            <NavLink
              key={path}
              title={label}
              to={`/${user.role}/${path}`}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `mqd-nav-link${isActive ? " mqd-nav-link--active" : ""}`
              }
            >
              <span className="mqd-nav-mark" aria-hidden="true">
                {icon}
              </span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="mqd-logout" onClick={logout} title="Logout">
          <span aria-hidden="true">↪</span>
          <span>Logout</span>
        </button>
      </aside>
      {mobileOpen && (
        <button
          className="mqd-mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <header className="mqd-topbar">
        <button
          className="mqd-mobile-toggle"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label="Open navigation"
        >
          <span className="mqd-hamburger" />
        </button>
        <div className="mqd-topbar-copy">
          <strong className="mqd-topbar-title">
            Maulana Azad National Institute of Technology, Bhopal
          </strong>
          <small>Academic Query and Grievance Management System</small>
        </div>
        <div className="mqd-topbar-actions">
          <NotificationBell token={user.token} />
          <div className="mqd-profile">
            <span className="mqd-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
            <span>
              <strong>{user.name}</strong>
              <small>
                {user.role}
                {user.department ? ` · ${user.department.toUpperCase()}` : ""}
              </small>
            </span>
          </div>
        </div>
      </header>
      <main className="mqd-main-content">{children}</main>
    </div>
  );
}

function PublicMenu() {
  return (
    <header className="mqd-public-header">
      <Link to="/" className="mqd-public-brand">
        <img src={logo} alt="MANIT logo" />
        <span>
          <strong>MANIT Query Desk</strong>
          <small>Academic Query and Grievance Management System</small>
        </span>
      </Link>
      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        <NavLink to="/register">Create Account</NavLink>
        <NavLink to="/login" className="mqd-public-login">
          Login
        </NavLink>
      </nav>
    </header>
  );
}
