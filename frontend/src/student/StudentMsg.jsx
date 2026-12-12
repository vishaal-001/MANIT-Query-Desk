import { useSelector } from "react-redux";
import "./Queries.css";

export default function StudentMsg() {
    const user = useSelector(store => store.userinfo.value);

    return (
        <div className="query bg-light min-vh-100">

            {/* Header */}
            <section
                className="page-heading py-5 text-dark"
                style={{
                    background: "#f6efe7"
                }}
            >
                <div className="container text-center">
                    <h1 className="display-5 fw-bold">
                        {user.name}, Your Messages
                    </h1>
                    <p className="mt-2 text-muted">
                        Messages sent by faculty will appear here.
                    </p>
                </div>
            </section>

            {/* Messages */}
            <section className="py-5">
                <div className="container">
                    <div className="row g-4">

                        {/* Example Card */}
                        <div className="col-12 col-md-6 col-lg-4">
                            <div
                                className="card h-100 border-0 shadow-sm rounded-4"
                                style={{
                                    background: "#fff9f4"
                                }}
                            >
                                <div className="card-body p-4">

                                    <div className="d-flex justify-content-between mb-2">
                                        <h5 className="fw-semibold mb-0">Title</h5>
                                        <span className="text-muted small">12 Jan 2025</span>
                                    </div>

                                    <div className="mb-3">
                                        <span
                                            className="badge px-3 py-2"
                                            style={{
                                                background: "#e8d8c4",
                                                color: "#5a4633"
                                            }}
                                        >
                                            Faculty
                                        </span>
                                    </div>

                                    <p className="text-secondary">
                                        Message content goes here…
                                    </p>

                                </div>
                            </div>
                        </div>

                        {/* map more messages here */}

                    </div>
                </div>
            </section>

        </div>
    );
}
