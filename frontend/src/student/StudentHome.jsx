import { useSelector } from "react-redux";

export default function StudentHome() {
  const user = useSelector((store) => store.userinfo.value);
  return (
    <>
      <section className="page-heading">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="header-text">
                <h4>Welcome Student</h4>
                <h1>Hello {user.name} 👋</h1>
                <p>Your academic journey, activities, and placement prep — all in one place.</p>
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
                <div className="count-digit">12</div>
                <div className="count-title">Active Courses</div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="count-area-content">
                <div className="count-digit">87%</div>
                <div className="count-title">Attendance</div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="count-area-content">
                <div className="count-digit">4</div>
                <div className="count-title">Placement Tasks Pending</div>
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
                <h4>Your Courses</h4>
                <p>Track subjects, assignments, internal marks, and academic progress in real time.</p>
                <a href="/student/courses" className="main-gradient-button">View Courses</a>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="service-item">
                <h4>Activities & Clubs</h4>
                <p>Join events, view participation history, and stay updated on campus activities.</p>
                <a href="/student/activities" className="main-gradient-button">Explore Activities</a>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="service-item">
                <h4>Placement Dashboard</h4>
                <p>Check drives, eligibility, resume status, skill tests, and training materials.</p>
                <a href="/student/placement" className="main-gradient-button">Go to Placement</a>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
