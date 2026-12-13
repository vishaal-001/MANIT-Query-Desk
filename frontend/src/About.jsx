import { Link } from "react-router-dom"
import logo from "./assets/assets/images/manit_logo.png"

const features = [
  [
    "Role-based access",
    "Separate workspaces for students, faculty, HODs, and administrators.",
  ],
  [
    "Query routing",
    "Route queries to a specific faculty member, the HOD, or the public department queue.",
  ],
  [
    "Tracking and history",
    "Follow tracking IDs, conversations, assignments, status changes, and resolution history.",
  ],
  [
    "Notifications",
    "Receive in-app updates for responses, assignments, announcements, and approvals.",
  ],
  [
    "Secure account workflows",
    "Use official student email verification and role-based staff approval.",
  ],
]

const roles = [
  ["Student", "Submit, track, discuss, escalate, and close academic queries."],
  [
    "Faculty",
    "Respond to assigned and authorized department queries and publish relevant announcements.",
  ],
  [
    "Head of Department",
    "Monitor department activity, manage escalations, and approve faculty requests.",
  ],
  [
    "Administrator",
    "Manage institute-wide users, approvals, monitoring, and announcements.",
  ],
]

export default function About() {
  return (
    <main className="mqd-info-page">
      <section className="mqd-info-hero">
        <div>
          <p className="mqd-eyebrow">About the project</p>
          <h1>About MANIT Query Desk</h1>
          <p className="mqd-info-lead">
            MANIT Query Desk — A Role-Based Academic Query and Grievance
            Management System for structured academic communication and
            accountable query resolution.
          </p>
        </div>
        <div className="mqd-info-brand-card">
          <img src={logo} alt="MANIT logo" />
          <strong>MANIT Query Desk</strong>
          <span>Academic Query and Grievance Management System</span>
        </div>
      </section>
      <section className="mqd-info-section mqd-info-two-column">
        <div>
          <p className="mqd-eyebrow">Project overview</p>
          <h2>One clear place for academic support</h2>
          <p>
            Students can raise academic queries and grievances, select an
            appropriate audience, follow responses, and see progress through a
            consistent lifecycle. Authorized academic staff can respond, assign,
            escalate, and resolve queries within their department or institute
            scope.
          </p>
        </div>
        <div className="mqd-info-panel">
          <h3>Problem statement</h3>
          <p>
            Unorganized communication can make academic concerns difficult to
            track, delay responses, and obscure responsibility. A centralized
            query desk keeps the conversation, status, history, and authorized
            participants connected.
          </p>
        </div>
      </section>
      <section className="mqd-info-section">
        <div className="mqd-section-heading mqd-section-heading--left">
          <p className="mqd-eyebrow">What it supports</p>
          <h2>Project objectives</h2>
        </div>
        <div className="mqd-info-list">
          <span>Centralize academic queries and grievances.</span>
          <span>
            Improve communication between students and academic staff.
          </span>
          <span>
            Provide transparent query tracking and resolution history.
          </span>
          <span>Support confidential communication where appropriate.</span>
          <span>
            Improve accountability through assignments and status tracking.
          </span>
          <span>Organize relevant department announcements.</span>
        </div>
      </section>
      <section className="mqd-info-section mqd-info-section--muted">
        <div className="mqd-section-heading mqd-section-heading--left">
          <p className="mqd-eyebrow">Core capabilities</p>
          <h2>Key features</h2>
        </div>
        <div className="mqd-feature-grid">
          {features.map(([title, description]) => (
            <article className="mqd-feature-card" key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mqd-info-section">
        <div className="mqd-section-heading mqd-section-heading--left">
          <p className="mqd-eyebrow">Designed for four roles</p>
          <h2>User roles</h2>
        </div>
        <div className="mqd-role-grid">
          {roles.map(([title, description]) => (
            <article className="mqd-info-panel" key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mqd-info-footer-cta">
        <div>
          <p className="mqd-eyebrow">Academic project</p>
          <h2>M.Tech in Advanced Computing</h2>
          <p>
            Maulana Azad National Institute of Technology, Bhopal
            <br />
            Academic software development project
          </p>
        </div>
      </section>
    </main>
  )
}
