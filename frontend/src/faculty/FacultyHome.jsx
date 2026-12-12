import { useSelector } from "react-redux";

export default function FacultyHome() {
  const user = useSelector((store) => store.userinfo.value);

  return (
    <>
      <section className="page-heading">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="header-text">
                <h4>Welcome Faculty</h4>
                <h1>Hello {user.name} 👋</h1>
                <p>Manage students, resolve queries, upload documents, and guide academic progress.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="more-info">
        <div className="container">
          <div className="row">

            <div className="col-lg-4">
              <div className="count-area-content">
                <div className="count-digit">38</div>
                <div className="count-title">Students Assigned</div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="count-area-content">
                <div className="count-digit">7</div>
                <div className="count-title">Pending Queries</div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="count-area-content">
                <div className="count-digit">0</div>
                <div className="count-title">Docs Uploaded</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Sections */}
      <section className="services">
        <div className="container">
          <div className="row">

            <div className="col-lg-4">
              <div className="service-item">
                <h4>Handle Queries</h4>
                <p>View and respond to student queries quickly from one place.</p>
                <a href="/faculty/queries" className="main-gradient-button">View Queries</a>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="service-item">
                <h4>Upload Documents</h4>
                <p>Share study materials, notices, and assignment documents.</p>
                <a href="/faculty/docs" className="main-gradient-button">Manage Docs</a>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="service-item">
                <h4>Send Messages</h4>
                <p>Broadcast important updates to students instantly.</p>
                <a href="/faculty/msg" className="main-gradient-button">Send Message</a>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
