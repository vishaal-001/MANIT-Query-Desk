import { useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import "./Queries.css";
import webService from "../services/WebService";

export default function StudentQueries() {
  const subRef = useRef();
  const queryRef = useRef();

  const user = useSelector((store) => store.userinfo.value);
  const [queries, setQueries] = useState([]);
  const [answers, setAnswers] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [editSubject, setEditSubject] = useState("");
  const [editQuery, setEditQuery] = useState("");

  useEffect(() => {
    let active = true;

    const loadQueries = async () => {
      const response = await webService.getCallWithToken(
        webService.URLS.STUD_QUERIES,
        user.token
      );
      if (active && response.status) {
        setQueries(response.data);
      }
    };

    loadQueries();
    return () => {
      active = false;
    };
  }, [user.token]);

  const sendQuery = async (evt) => {
    evt.preventDefault();
    const obj = {
      subject: subRef.current.value,
      query_text: queryRef.current.value,
    };
    const response = await webService.postCallWithToken(
      webService.URLS.ASK_QUERY,
      obj,
      user.token
    );
    if (response.status) {
      alert("Query Sent");
      setQueries([...queries, response.data]); // FIXED
      evt.target.reset();
    }
  };

  return (
    <div className="bg-light min-vh-100">
      <section className="py-5 text-white" style={{ background: "gray" }}>
        <div className="container text-center">
          <h1 className="fw-bold">{user.name}, Need Help?</h1>
          <p className="lead opacity-75">
            Submit your queries and track responses from faculty.
          </p>
        </div>
      </section>

      <section className="py-4">
        <div className="container">
          <div className="card shadow border-0 rounded-4 p-4 mx-auto" style={{ maxWidth: "850px" }}>
            <h4 className="fw-bold mb-3">Ask a New Query</h4>

            <form onSubmit={sendQuery} className="mt-3">
              <div className="mb-3">
                <label className="form-label fw-semibold">Subject</label>
                <input
                  type="text"
                  ref={subRef}
                  className="form-control rounded-3"
                  placeholder="Enter subject..."
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Query</label>
                <textarea
                  ref={queryRef}
                  rows="3"
                  className="form-control rounded-3"
                  placeholder="Type your query..."
                  required
                ></textarea>
              </div>

              <button className="btn btn-primary px-4 py-2 rounded-pill">
                Submit Query
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="py-4">
        <div className="container">
          <h3 className="fw-bold mb-4">Your Queries</h3>

          <div className="row g-4">
            {queries.map((qu, index) => (
              <div className="col-md-6 col-lg-4" key={index}>
                <div className="card shadow-sm border-0 rounded-4 h-100">
                  <div className="card-body">
                    <h5 className="fw-bold">{qu.subject}</h5>
                    <div className="text-muted small mb-2">
                      {qu.createdAt?.toString().split("T")[0]}
                    </div>
                    <p className="text-secondary">{qu.query_text}</p>

                    <span className="badge bg-primary mb-3">{qu.status}</span>

                    <div className="d-flex justify-content-between">
                      <button
                        className="btn btn-sm btn-outline-primary rounded-pill"
                        onClick={() => {
                          setAnswers(qu.answers || []);
                          setShowModal(true);
                        }}
                      >
                        Answers
                      </button>

                      <button
                        className="btn btn-sm btn-outline-success rounded-pill"
                        onClick={() => {
                          setEditSubject(qu.subject);
                          setEditQuery(qu.query_text);
                          setShowEditModal(true);
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger rounded-pill"
                        onClick={() => setShowDeleteModal(true)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {queries.length === 0 && (
              <div className="text-center text-muted py-5">
                No queries found.
              </div>
            )}
          </div>
        </div>
      </section>

      {showModal && (
        <div className="modal-backdrop-custom">
          <div className="custom-modal">
            <h4 className="fw-bold mb-3">Answers</h4>

            {answers.length === 0 ? (
              <p className="text-muted">No answers yet.</p>
            ) : (
              answers.map((ans, i) => (
                <div key={i} className="p-3 mb-3 rounded bg-light border">
                  <div className="fw-bold">{ans.responseby}</div>
                  <div>{ans.response_text}</div>
                  <div className="small text-muted mt-1">
                    {ans.createdAt?.toString().split("T")[0]}
                  </div>
                </div>
              ))
            )}

            <button
              className="btn btn-dark rounded-pill mt-3"
              onClick={() => setShowModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-backdrop-custom">
          <div className="custom-modal">
            <h4 className="fw-bold mb-3">Edit Query</h4>

            <div className="mb-3">
              <label className="form-label fw-semibold">Subject</label>
              <input
                type="text"
                className="form-control"
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Query</label>
              <textarea
                rows="2"
                className="form-control"
                value={editQuery}
                onChange={(e) => setEditQuery(e.target.value)}
              ></textarea>
            </div>

            <div className="d-flex justify-content-end mt-3">
              <button
                className="btn btn-secondary rounded-pill me-2"
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary rounded-pill">Update</button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="modal-backdrop-custom">
          <div className="custom-modal text-center">
            <h4 className="fw-bold text-danger mb-3">Delete Query?</h4>
            <p className="text-muted">This action cannot be undone.</p>

            <div className="d-flex justify-content-center mt-3">
              <button
                className="btn btn-secondary rounded-pill me-2"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger rounded-pill"
                onClick={() => setShowDeleteModal(false)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
