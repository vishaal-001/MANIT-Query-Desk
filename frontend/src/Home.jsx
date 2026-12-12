export default function Home() {
  return (
    <>
      <section className="main-banner" id="top">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 align-self-center">
              <div className="header-text">
                <h6>Welcome to AITR</h6>
                <h2>
                  Unified Student Engagement & <em>Placement Portal</em>
                </h2>
                <div className="main-button-gradient">
                  <div className="scroll-to-section">
                    <a href="#contact-section">Start Exploring</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="right-image">
                <img
                  src="/src/assets/assets/images/banner-right-image.png"
                  alt=""
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="our-courses" id="courses">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 offset-lg-3">
              <div className="section-heading">
                <h6>PORTAL FEATURES</h6>
                <h4>
                  What This Portal <em>Offers</em>
                </h4>
                <p>
                  "A smart, centralized platform built at <b>AITR</b> to manage
                  student queries, engagement, placement tracking, and academic
                  workflows seamlessly."
                </p>
              </div>
            </div>

            <div className="col-lg-12">
              <div className="naccs">
                <div className="tabs">
                  <div className="row">
                    <div className="col-lg-3">
                      <div className="menu">
                        <div className="active gradient-border">
                          <span>Query Management</span>
                        </div>
                        <div className="gradient-border">
                          <span>Placement Tracking</span>
                        </div>
                        <div className="gradient-border">
                          <span>Student Engagement</span>
                        </div>
                        <div className="gradient-border">
                          <span>Admin Tools</span>
                        </div>
                      </div>
                    </div>

                    <div className="col-lg-9">
                      <ul className="nacc">
                        <li className="active">
                          <div>
                            <div className="left-image">
                              <img
                                src="/src/assets/assets/images/courses-01.jpg"
                                alt=""
                              />
                              <div className="price"><h6>Module 01</h6></div>
                            </div>
                            <div className="right-content">
                              <h4>Query Management</h4>
                              <p>
                                Students can raise academic or placement-related
                                queries, and faculties/admins can respond, track
                                status, and manage resolution effectively.
                              </p>
                              <span>Real-Time Status</span>
                              <span>Streamlined Workflow</span>
                              <span className="last-span">
                                Automated Notifications
                              </span>
                              <div className="text-button">
                                <a href="#">Explore Module</a>
                              </div>
                            </div>
                          </div>
                        </li>

                        <li>
                          <div>
                            <div className="left-image">
                              <img
                                src="/src/assets/assets/images/courses-02.jpg"
                                alt=""
                              />
                              <div className="price"><h6>Module 02</h6></div>
                            </div>
                            <div className="right-content">
                              <h4>Placement Tracking</h4>
                              <p>
                                Track applied companies, resume status, skill
                                progress, training sessions, and overall
                                placement readiness inside a structured
                                dashboard.
                              </p>
                              <span>Skill Insights</span>
                              <span>Company Tracking</span>
                              <span className="last-span">Resume Status</span>
                              <div className="text-button">
                                <a href="#">Explore Module</a>
                              </div>
                            </div>
                          </div>
                        </li>

                        <li>
                          <div>
                            <div className="left-image">
                              <img
                                src="/src/assets/assets/images/courses-03.jpg"
                                alt=""
                              />
                              <div className="price"><h6>Module 03</h6></div>
                            </div>
                            <div className="right-content">
                              <h4>Student Engagement</h4>
                              <p>
                                Centralized system for monitoring attendance,
                                event participation, notices, and academic
                                involvement — keeping students always updated.
                              </p>
                              <span>Attendance</span>
                              <span>Event Updates</span>
                              <span className="last-span">Notices</span>
                              <div className="text-button">
                                <a href="#">Explore Module</a>
                              </div>
                            </div>
                          </div>
                        </li>

                        <li>
                          <div>
                            <div className="left-image">
                              <img
                                src="/src/assets/assets/images/courses-04.jpg"
                                alt=""
                              />
                              <div className="price"><h6>Module 04</h6></div>
                            </div>
                            <div className="right-content">
                              <h4>Admin & Faculty Tools</h4>
                              <p>
                                Administrators and faculties get complete
                                control to verify queries, update placement data,
                                analyze engagement metrics, and generate reports.
                              </p>
                              <span>Dashboards</span>
                              <span>Reports</span>
                              <span className="last-span">Data Insights</span>
                              <div className="text-button">
                                <a href="#">Explore Module</a>
                              </div>
                            </div>
                          </div>
                        </li>
                      </ul>
                    </div>

                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section className="testimonials" id="testimonials">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-heading">
                <h6>Feedback</h6>
                <h4>
                  What Students <em>Say</em>
                </h4>
              </div>
            </div>

            <div className="col-lg-12">
              <div
                className="owl-testimonials owl-carousel"
                style={{ position: "relative", zIndex: "5" }}
              >
                <div className="item">
                  <p>
                    “The portal makes handling queries extremely easy — finally,
                    something organized!”
                  </p>
                  <h4>Student User</h4>
                  <span>B.Tech CSE</span>
                  <img src="/src/assets/assets/images/quote.png" alt="" />
                </div>

                <div className="item">
                  <p>
                    “Placement tracking is so smooth. Everything stays updated
                    without confusion.”
                  </p>
                  <h4>Final Year Student</h4>
                  <span>Placement Batch</span>
                  <img src="/src/assets/assets/images/quote.png" alt="" />
                </div>

                <div className="item">
                  <p>
                    “Faculty can now respond faster and manage student concerns
                    in a structured way.”
                  </p>
                  <h4>Faculty Member</h4>
                  <span>AITR</span>
                  <img src="/src/assets/assets/images/quote.png" alt="" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
