import { useSelector } from "react-redux";
import { useState } from "react";

export default function FacultyDocs() {
    const user = useSelector(store => store.userinfo.value);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    return (
        <div style={{ background: "#2e2a27" }} className="min-vh-100">

            {/* HEADER */}
            <section className="py-5 text-center text-white"
                style={{ background: "#3a352f" }}>
                <div className="container">
                    <h1 className="fw-bold" style={{ color: "#d1a768" }}>
                        {user.name}, Upload Documents
                    </h1>
                    <p className="mt-2 opacity-75">
                        Share study material with your students.
                    </p>
                </div>
            </section>

            {/* CONTENT */}
            <section className="py-4">
                <div className="container">

                    {/* FORM CARD */}
                    <form className="mb-4 card shadow-sm border-0 p-4"
                        style={{ background: "#f8f5f2" }}>
                        <div className="row g-3 align-items-end">
                            <div className="col-md-4">
                                <label htmlFor="subject" className="form-label fw-semibold">
                                    Subject
                                </label>
                                <input type="text" id="subject" placeholder="Subject"
                                    className="form-control" required />
                            </div>

                            <div className="col-md-4">
                                <label htmlFor="title" className="form-label fw-semibold">
                                    Title
                                </label>
                                <input type="text" id="title" placeholder="Title"
                                    className="form-control" required />
                            </div>

                            <div className="col-md-4">
                                <label htmlFor="file" className="form-label fw-semibold">
                                    File
                                </label>
                                <input type="file" id="file"
                                    className="form-control bg-light border-0"
                                    required />
                            </div>
                        </div>

                        <div className="row mt-4">
                            <div className="col text-end">
                                <button className="btn px-4 py-2 rounded-pill shadow"
                                    style={{ background: "#d1a768", color: "#2e2a27" }}>
                                    <i className="bi bi-upload me-2"></i>Upload
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* DOCUMENT LIST */}
                    <div className="row g-4">
                        <div className="col-12 col-md-6 col-lg-4">
                            <div className="card border-0 shadow-sm h-100"
                                style={{ background: "#f8f5f2" }}>
                                <div className="card-body">
                                    <div className="d-flex justify-content-between">
                                        <h5 className="fw-semibold">Title</h5>
                                        <span className="text-muted small">Date</span>
                                    </div>

                                    <div className="mt-2 mb-3">
                                        <span className="badge px-3 py-2 fs-6"
                                            style={{ background: "#d1a768", color: "#2e2a27" }}>
                                            Subject
                                        </span>
                                    </div>

                                    <div className="d-flex justify-content-end">
                                        <button
                                            className="btn btn-danger btn-sm px-3 shadow-sm"
                                            onClick={() => setShowDeleteModal(true)}
                                        >
                                            <i className="bi bi-trash me-2"></i>Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* MODAL */}
                    <DeleteDocModal
                        show={showDeleteModal}
                        onClose={() => setShowDeleteModal(false)}
                    />

                </div>
            </section>
        </div>
    );
}

function DeleteDocModal({ show, onClose }) {
    if (!show) return null;

    return (
        <div
            className="d-flex justify-content-center align-items-center position-fixed top-0 start-0 w-100 h-100"
            style={{ background: "rgba(0,0,0,0.5)", zIndex: 9999 }}
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 rounded-4">

                    <div className="modal-header bg-danger text-white rounded-top-4">
                        <h5 className="modal-title fw-semibold">
                            <i className="bi bi-exclamation-triangle-fill me-2"></i>
                            Confirm Delete
                        </h5>
                        <button className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body text-center">
                        <p className="fs-5">Are you sure you want to delete this document?</p>
                        <p className="text-muted">This action cannot be undone.</p>
                    </div>

                    <div className="modal-footer justify-content-center">
                        <button className="btn btn-secondary px-4" onClick={onClose}>
                            Cancel
                        </button>
                        <button className="btn btn-danger px-4" onClick={onClose}>
                            Delete
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
