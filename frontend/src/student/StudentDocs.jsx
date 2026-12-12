import { useSelector } from "react-redux";
import "./Queries.css";

export default function StudentDocs() {
    const user = useSelector(store => store.userinfo.value);

    return (
        <div className="query bg-light min-vh-100">

            {/* Header */}
            <section className="page-heading py-5 text-white"
                style={{
                    background: "linear-gradient(135deg, gray, white)"
                }}
            >
                <div className="container text-center">
                    <h1 className="display-5 fw-bold">
                        {user.name}, Your Documents
                    </h1>
                    <p className="lead mt-2 opacity-75">
                        All your official documents in one place.
                    </p>
                </div>
            </section>

            {/* Docs Section */}
            <section className="py-5">
                <div className="container">

                    <div className="mb-4 text-center">
                        <h3 className="fw-bold">Available Downloads</h3>
                        <p className="text-muted">Click to get your files quickly.</p>
                    </div>

                    <div className="row g-4">

                        {/* Example Card */}
                        <div className="col-12 col-md-6 col-lg-4">
                            <div
                                className="card border-0 shadow h-100 rounded-4"
                                style={{ overflow: "hidden" }}
                            >
                                <div className="card-body p-4">

                                    <div className="mb-3">
                                        <span className="badge bg-primary px-3 py-2">
                                            Subject
                                        </span>
                                    </div>

                                    <h5 className="fw-bold mb-1">Document Title</h5>
                                    <p className="text-muted small mb-4">Uploaded on: 12 Jan 2025</p>

                                    <div className="d-flex justify-content-end">
                                        <button className="btn btn-success rounded-pill px-4 shadow-sm">
                                            <i className="bi bi-download me-2"></i>Download
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Add more mapped docs here... */}

                    </div>

                </div>
            </section>

        </div>
    );
}
