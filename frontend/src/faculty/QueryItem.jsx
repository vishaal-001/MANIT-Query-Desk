import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import webService from "../services/WebService";
import { useToast } from "../shared/ToastProvider";

export default function QueryItem({ q, addAnswer, updateStatus }) {
  const answerRef = useRef();
  const user = useSelector((store) => store.userinfo.value);
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  const send = async (event) => {
    event.preventDefault();
    setSaving(true);
    const response = await webService.postCallWithToken(
      webService.URLS.FACULTY_MESSAGE(q.id),
      { response_text: answerRef.current.value },
      user.token,
    );
    if (response.status) {
      event.target.reset();
      addAnswer(response.data, q.id);
      notify("Response sent.", "success");
    } else notify(response.msg, "error", 7000);
    setSaving(false);
  };

  const changeStatus = async (status) => {
    const response = await webService.patchCallWithToken(
      webService.URLS.FACULTY_STATUS(q.id),
      { status },
      user.token,
    );
    if (response.status) updateStatus(response.data);
    notify(response.msg, response.status ? "success" : "error");
  };

  return (
    <div className="col-xl-6 col-md-6 col-lg-6">
      <div className="card mb-4 shadow-lg border-0 rounded-4">
        <div className="card-body p-4">
          <div className="d-flex flex-column flex-md-row align-items-md-center mb-2 gap-2">
            <div className="flex-grow-1">
              <h5 className="mb-1 fw-semibold text-primary">{q.subject}</h5>
              <span className="text-muted small">
                {q.student?.name} · {q.category}
              </span>
            </div>
            <span className="badge bg-info text-dark fs-6 px-3 py-2">
              {q.status}
            </span>
          </div>
          <p className="card-text fs-5 text-secondary">{q.query_text}</p>
          <div className="mb-2">
            <strong className="text-primary">Faculty Responses</strong>
            {q.answers?.length ? (
              q.answers.map((response) => (
                <div
                  key={response.id}
                  className="d-flex flex-column mb-2 ps-2 border-start border-3 border-primary bg-light rounded-2"
                >
                  <span className="fw-bold">
                    {response.responder?.name ||
                      `Faculty #${response.responseby}`}
                  </span>
                  <span>{response.response_text}</span>
                </div>
              ))
            ) : (
              <p className="text-muted">No responses yet.</p>
            )}
          </div>
          {q.status !== "closed" && (
            <form className="mt-3" onSubmit={send}>
              <div className="input-group">
                <input
                  ref={answerRef}
                  type="text"
                  maxLength={5000}
                  className="form-control rounded-start-pill"
                  placeholder="Write your answer..."
                  required
                />
                <button
                  className="btn btn-primary rounded-end-pill px-4"
                  disabled={saving}
                >
                  {saving ? "Sending…" : "Respond"}
                </button>
              </div>
            </form>
          )}
          <div className="d-flex gap-2 mt-3">
            {q.status === "open" && (
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => changeStatus("in_progress")}
              >
                Start work
              </button>
            )}
            {q.status === "in_progress" && (
              <button
                className="btn btn-sm btn-outline-success"
                onClick={() => changeStatus("resolved")}
              >
                Mark resolved
              </button>
            )}
            {q.status === "resolved" && (
              <button
                className="btn btn-sm btn-outline-warning"
                onClick={() => changeStatus("in_progress")}
              >
                Reopen
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
