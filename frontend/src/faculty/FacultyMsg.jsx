import { useSelector } from "react-redux";
import { useState } from "react";

export default function FacultyMsg() {
    const user = useSelector(store => store.userinfo.value);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    return (
        <div style={{ background: "#2e2a27" }} className="min-vh-100">

            {/* HEADER */}
            <section className="py-5 text-center text-white" style={{ background: "#3a352f" }}>
                <div className="container">
                    <h1 className="fw-bold display-5" style={{ color: "#d1a768" }}>
                        {user.name}, Send Messages
                    </h1>
                    <p className="mt-2 opacity-75">Notify students with important updates.</p>
                </div>
            </section>

            {/* MAIN CONTENT */}
            <section className="py-5">
                <div className="container">

                    {/* MESSAGE FORM */}
                    <form className="mb-4 card shadow-sm border-0 p-4"
                          style={{ background: "#f8f5f2" }}>
                        <div className="row g-3">

                            <div className="col-md-4">
                                <label htmlFor="title" className="form-label fw-semibold">Title</label>
                                <input type="text" id="title"
                                       placeholder="Enter title"
                                       className="form-control" required />
                            </div>

                            <div className="col-md-8">
                                <label htmlFor="msg" className="form-label fw-semibold">Message</label>
                                <input type="text" id="msg"
                                       placeholder="Type your message"
                                       className="form-control" required />
                            </div>

                        </div>

                        <div className="row mt-4">
                            <div className="col text-end">
                                <button
                                    className="btn px-4 py-2 rounded-pill shadow"
                                    style={{ background: "#d1a768", color: "#2e2a27" }}
                                >
                                    <i className="bi bi-send me-2"></i>Send Message
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* MESSAGES LIST */}
                    <div className="row g-4">

                        <div className="col-12 col-md-6 col-lg-4">
                            <div className="card shadow-sm border-0 h-100"
                                 style={{ background: "#f8f5f2" }}>
                                <div className="card-body">

                                    <div className="d-flex justify-content-between mb-2">
                                        <h5 className="mb-0 fw-semibold">Title</h5>
                                        <span className="text-muted small">Date</span>
                                    </div>

                                    <p className="text-secondary fs-6">Message content goes here...</p>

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

                        {/* Repeat mapped data here */}

                    </div>

                    <DeleteMsgModal
                        show={showDeleteModal}
                        onClose={() => setShowDeleteModal(false)}
                    />

                </div>
            </section>

        </div>
    );
}

/* MODAL - Clean, No Bootstrap Backdrop Bugs */
function DeleteMsgModal({ show, onClose }) {
    if (!show) return null;

    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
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
                        <p className="fs-5">Are you sure you want to delete this message?</p>
                        <p className="text-muted">This action cannot be undone.</p>
                    </div>

                    <div className="modal-footer justify-content-center">
                        <button className="btn btn-secondary px-4" onClick={onClose}>Cancel</button>
                        <button className="btn btn-danger px-4"
                                onClick={() => { /* delete logic */ onClose(); }}>
                            Delete
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
