import { Link } from "react-router-dom"
import logo from "./assets/assets/images/manit_logo.png"

const features = [
  ["01", "Academic query submission", "Raise categorized academic and administrative questions from one trusted place."],
  ["02", "Faculty and HOD communication", "Keep every response and follow-up message connected to the original query."],
  ["03", "Confidential grievance handling", "Role-based access helps keep private concerns visible only to authorized people."],
  ["04", "Query tracking and resolution", "Follow status, priority, responses, and the progress of each request."],
  ["05", "Department announcements", "Stay informed about relevant updates from your department and institute."],
  ["06", "Academic document access", "Find department documents shared by authorized faculty members."],
]

export default function Home() {
  return (
    <main className="mqd-public-page">
      <section className="mqd-hero">
        <div className="mqd-hero-copy">
          <p className="mqd-eyebrow">Academic support, organized</p>
          <h1>A clearer way to raise, track, and resolve academic queries.</h1>
          <p className="mqd-hero-text">MANIT Query Desk brings students, faculty, and department leadership together around a transparent and structured query management workflow.</p>
          <div className="mqd-hero-actions"><Link className="mqd-button mqd-button--primary" to="/login">Login to portal</Link><Link className="mqd-button mqd-button--secondary" to="/register">Create Account</Link></div>
          <p className="mqd-hero-note">Create an account as a Student, Faculty member, or HOD. Administrators use authorized credentials.</p>
        </div>
        <div className="mqd-hero-panel" aria-label="Portal overview"><img src={logo} alt="MANIT logo" /><span>MANIT Query Desk</span><strong>Academic Query and<br />Grievance Management System</strong><div className="mqd-hero-panel-line" /><small>Maulana Azad National Institute of Technology, Bhopal</small></div>
      </section>

      <section className="mqd-section" aria-labelledby="features-heading"><div className="mqd-section-heading"><p className="mqd-eyebrow">One connected workflow</p><h2 id="features-heading">Support for the complete query journey</h2><p>Purpose-built tools for submitting concerns, communicating with authorized staff, and reaching resolution.</p></div><div className="mqd-feature-grid">{features.map(([number, title, description]) => <article className="mqd-feature-card" key={title}><span className="mqd-feature-number">{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>

      <section className="mqd-how-it-works" aria-labelledby="how-heading"><div className="mqd-section-heading mqd-section-heading--light"><p className="mqd-eyebrow">Simple by design</p><h2 id="how-heading">How it works</h2></div><div className="mqd-steps"><div><span>1</span><h3>Sign in or create an account</h3><p>Students, faculty members, and HODs can choose the registration path that matches their role.</p></div><div><span>2</span><h3>Submit or manage a query</h3><p>Choose the relevant category and share the details needed for a useful response.</p></div><div><span>3</span><h3>Track the outcome</h3><p>Review responses, status updates, and resolution progress from your dashboard.</p></div></div></section>

      <footer className="mqd-public-footer"><div><strong>MANIT Query Desk</strong><p>Academic Query and Grievance Management System</p></div><div><p>Maulana Azad National Institute of Technology, Bhopal</p><small>Existing third-party template assets are retained with their original attribution.</small></div></footer>
    </main>
  )
}
