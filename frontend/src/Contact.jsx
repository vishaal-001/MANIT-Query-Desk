export default function Contact() {
  return (
    <>
      <section className="page-heading">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="header-text">
                <h4>Unified Student Engagement & Placement Portal</h4>
                <h1>Get in Touch</h1>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="more-info">
        <div className="container">
          <div className="row">
            <div className="col-lg-5">
              <div className="section-heading">
                <h6>About This Portal</h6>
                <h4>Created To <em>Support Students</em></h4>
              </div>

              <p>
                This platform is built to streamline student engagement, simplify
                academic and placement communication, and help institutes manage 
                everything from queries to career progression on a single dashboard.
                <br /><br />
                Designed and developed with a focus on clarity, speed, and 
                real-world academic workflows, it ensures students and faculties 
                stay connected and informed.
              </p>

              <ul>
                <li>- Track queries with real-time updates.</li>
                <li>- Monitor placement progress and readiness.</li>
                <li>- Receive announcements instantly.</li>
                <li>- Faculty tools built for efficiency.</li>
              </ul>
            </div>

            <div className="col-lg-6 offset-lg-1 align-self-center">
              <div className="row">
                <div className="col-6">
                  <div className="count-area-content">
                    <div className="count-digit">1</div>
                    <div className="count-title">Centralized System</div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="count-area-content">
                    <div className="count-digit">500+</div>
                    <div className="count-title">Active Students</div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="count-area-content">
                    <div className="count-digit">50+</div>
                    <div className="count-title">Faculty Users</div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="count-area-content">
                    <div className="count-digit">10+</div>
                    <div className="count-title">Live Features</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-us">
        <div className="container">
          <div className="row">

            <div className="col-lg-12 ">
              <div id="map">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m28!1m12!1m3!1d7364.203583241928!2d75.81923623416313!3d22.71368214218804!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m13!3e3!4m5!1s0x3962fd1b6ad1e1d1%3A0x3ea5be52e917a1a3!2sBypass+Rd%2C+Manglia+Square%2C+Indore%2C+Madhya+Pradesh+453771!3m2!1d22.7152018!2d75.8350635!4m5!1s0x3962fd1b6ad1e1d1%3A0x3ea5be52e917a1a3!2sAcropolis+Institute+of+Technology+%26+Research!3m2!1d22.7152018!2d75.8350635!5e0!3m2!1sen!2sin!4v1700420000000 "
                  width="100%"
                  height="600px"
                  frameBorder="0"
                  allowFullScreen=""
                ></iframe>

                <div className="row">
                  <div className="col-lg-4 offset-lg-1">
                    <div className="contact-info">
                      <div className="icon">
                        <i className="fa fa-phone"></i>
                      </div>
                      <h4>Office</h4>
                      <span>+91 9826XXXXXX</span>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="contact-info">
                      <div className="icon">
                        <i className="fa fa-user"></i>
                      </div>
                      <h4>Developer</h4>
                      <span>Upkar Sisodiya</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

           

            {/* Social Icons */}
            <div className="col-lg-12">
              <ul className="social-icons">
                <li><a href="#"><i className="fa fa-facebook"></i></a></li>
                <li><a href="#"><i className="fa fa-twitter"></i></a></li>
                <li><a href="#"><i className="fa fa-linkedin"></i></a></li>
                <li><a href="#"><i className="fa fa-instagram"></i></a></li>
                <li><a href="#"><i className="fa fa-envelope"></i></a></li>
              </ul>
            </div>

            <div className="col-lg-12">
              <p className="copyright">
                © 2025 Unified Student Engagement & Placement Portal  
                <br />
                Developed by Upkar Sisodiya
              </p>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
