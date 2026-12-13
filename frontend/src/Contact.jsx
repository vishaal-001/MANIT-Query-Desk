import logo from "./assets/assets/images/manit_logo.png"

const faqs = [
  ["Who can register?", "Students, Faculty members, and HODs can use the public registration page. Administrator registration is not public."],
  ["Which email is required?", "Students must use an official @stu.manit.ac.in address. Faculty and HOD applicants may use any valid email address."],
  ["How do I submit a query?", "Sign in as a student, choose Raise New Query, select a category and routing type, then submit the details."],
  ["How can I track my query?", "The generated tracking ID and current status are available in My Queries and the query details view."],
  ["Who can access a Private HOD query?", "Only the submitting student and the authorized department HOD can access its content and conversation."],
  ["How are staff accounts approved?", "Faculty requests may be approved by the concerned HOD or an administrator. HOD requests require administrator approval."],
  ["How can I reset my student password?", "Use Password Reset with the registered official student email and verification code."],
]

export default function Contact() {
  return <main className="mqd-info-page">
    <section className="mqd-info-hero mqd-info-hero--compact"><div><p className="mqd-eyebrow">Help and guidance</p><h1>Contact &amp; Support</h1><p className="mqd-info-lead">Find practical guidance for using MANIT Query Desk and account assistance without relying on unofficial contact details.</p></div><div className="mqd-info-brand-card"><img src={logo} alt="MANIT logo" /><strong>Maulana Azad National Institute of Technology</strong><span>Bhopal, Madhya Pradesh, India</span><a href="https://www.manit.ac.in/" target="_blank" rel="noreferrer">Visit official institute website</a></div></section>
    <section className="mqd-info-section mqd-info-two-column"><div><p className="mqd-eyebrow">Academic query support</p><h2>Use the portal to keep each concern on track</h2><p>Registered students can submit an academic query, choose an appropriate routing type, track its progress with a tracking ID, communicate with authorized Faculty or HODs, and escalate eligible unresolved queries.</p></div><div className="mqd-info-panel"><h3>Account assistance</h3><ul className="mqd-info-bullets"><li>Students verify an official email using OTP.</li><li>Faculty registration requires HOD or Admin approval.</li><li>HOD registration requires Admin approval.</li><li>Approved users sign in with email and password.</li><li>Supported student accounts can use password reset.</li></ul></div></section>
    <section className="mqd-info-section mqd-info-section--muted"><div className="mqd-section-heading mqd-section-heading--left"><p className="mqd-eyebrow">Common questions</p><h2>Frequently asked questions</h2></div><div className="mqd-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="mqd-info-section mqd-info-contact-note"><p className="mqd-eyebrow">Application information</p><h2>Need help using the application?</h2><p>Sign in to access your role-specific workspace or create the account type that matches your role. The application sender <strong>manitquerydesk@gmail.com</strong>, where shown, is an automated email sender and not an official MANIT helpdesk or monitored support inbox.</p></section>
  </main>
}
