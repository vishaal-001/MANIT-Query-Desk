import { useEffect, useState } from "react";
import webService from "../services/WebService";
import { formatIST, formatDuration, titleCase } from "./DashboardUtils";
import Modal from "./Modal";
import { ConfirmDialog } from "./ActionDialogs";

function displayDate(value, fallback) {
  return value ? formatIST(value) : fallback;
}

function HodAssignmentControl({ query, token, onReload, onMessage }) {
  const [faculty, setFaculty] = useState([]);
  const [assigned, setAssigned] = useState(
    String(query.target_faculty_id || ""),
  );
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    webService
      .getCallWithToken(webService.URLS.DEPARTMENT_FACULTY, token)
      .then((result) => result.status && setFaculty(result.data || []));
  }, [token]);

  const reassign = () => {
    if (assigned) setConfirming(true);
  };
  const confirmReassign = async () => {
    setSaving(true);
    const result = await webService.patchCallWithToken(
      webService.URLS.HOD_ASSIGNMENT(query.id),
      { target_faculty_id: assigned },
      token,
    );
    setSaving(false);
    setConfirming(false);
    if (result.status) {
      onMessage("Faculty assignment updated successfully.");
      onReload();
    } else onMessage(result.msg);
  };

  return (
    <>
      <div className="mqd-assignment-dock">
        <strong>Faculty assignment</strong>
        <small>
          Currently assigned: {query.targetFaculty?.name || "Not assigned"}
        </small>
        <select
          aria-label="Assign faculty"
          value={assigned}
          onChange={(event) => setAssigned(event.target.value)}
        >
          <option value="">Select active faculty</option>
          {faculty.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <button
          className="mqd-button mqd-button--primary"
          disabled={saving || !assigned}
          onClick={reassign}
        >
          {saving ? "Saving…" : "Assign / reassign"}
        </button>
      </div>
      {confirming && (
        <ConfirmDialog
          title="Update faculty assignment"
          message="Reassign this query to the selected faculty member?"
          confirmLabel="Reassign"
          pending={saving}
          onConfirm={confirmReassign}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  );
}

function Conversation({
  query,
  user,
  text,
  setText,
  canRespond,
  saving,
  send,
}) {
  return (
    <>
      <h3>Query description</h3>
      <p className="mqd-query-description">
        {query.query_text || "No description provided."}
      </p>
      <h3>Conversation</h3>
      <div className="mqd-conversation">
        {query.answers?.length ? (
          query.answers.map((answer) => {
            const isMine =
              Number(answer.responseby) === Number(user?.id || user?.userid) ||
              (answer.sender_role === "student" &&
                Number(query.queryby) === Number(user?.id || user?.userid));
            const senderName = isMine
              ? "You"
              : answer.responder?.name ||
                (answer.sender_role === "student"
                  ? "Student"
                  : "Authorized staff");
            return (
              <div
                className={`mqd-message ${isMine ? "mqd-message--mine" : ""}`}
                key={answer.id}
              >
                <div className="mqd-message-heading">
                  <strong>{senderName}</strong>
                  <span>
                    {answer.responder?.role ||
                      answer.sender_role ||
                      "participant"}
                  </span>
                </div>
                <p>{answer.response_text}</p>
                <small>{formatIST(answer.createdAt)}</small>
              </div>
            );
          })
        ) : (
          <p className="mqd-dashboard-muted mqd-conversation-empty">
            No responses yet. Your authorized support team will appear here.
          </p>
        )}
      </div>
      {canRespond && (
        <form className="mqd-response-form" onSubmit={send}>
          <textarea
            rows="3"
            value={text}
            maxLength={5000}
            required
            placeholder="Write a follow-up response…"
            onChange={(event) => setText(event.target.value)}
          />
          <button
            className="mqd-button mqd-button--primary mqd-send-button"
            disabled={saving}
          >
            {saving ? "Sending…" : "↗ Send"}
          </button>
        </form>
      )}
    </>
  );
}

export default function QueryDetailsModal({
  query,
  user,
  role,
  token,
  onClose,
  onReload,
  onMessage,
}) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [action, setAction] = useState(false);
  const [confirmingStatus, setConfirmingStatus] = useState(false);
  const isPrivateAdmin = role === "admin" && query.query_type === "private_hod";
  const canRespond =
    role !== "admin" && !["closed", "deleted"].includes(query.status);
  const nextStatus =
    role === "student"
      ? { resolved: "closed", closed: "open" }[query.status]
      : {
          open: "in_progress",
          in_progress: "resolved",
          resolved: "in_progress",
          closed: "open",
        }[query.status];

  const send = async (event) => {
    event.preventDefault();
    setSaving(true);
    const result = await webService.postCallWithToken(
      webService.URLS.FACULTY_MESSAGE(query.id),
      { response_text: text },
      token,
    );
    setSaving(false);
    if (result.status) {
      setText("");
      onReload();
    } else onMessage(result.msg);
  };
  const changeStatus = () => {
    if (nextStatus) setConfirmingStatus(true);
  };
  const confirmStatus = async () => {
    setAction(true);
    const result = await webService.patchCallWithToken(
      webService.URLS.FACULTY_STATUS(query.id),
      { status: nextStatus },
      token,
    );
    setAction(false);
    setConfirmingStatus(false);
    if (result.status) onReload();
    else onMessage(result.msg);
  };

  return (
    <Modal
      title={
        isPrivateAdmin ? "Private HOD Query" : query.subject || "Query details"
      }
      labelledBy="query-details-title"
      onClose={onClose}
      wide={!isPrivateAdmin}
      compact={isPrivateAdmin}
    >
      <div className="mqd-query-details-heading">
        <p className="mqd-eyebrow">
          {query.tracking_id || "Query #" + query.id}
        </p>
      </div>
      {!isPrivateAdmin && (
        <h3 className="mqd-query-subject">
          {query.subject || "Query details"}
        </h3>
      )}
      <div className="mqd-query-meta mqd-query-meta--badges">
        <span
          className={`mqd-dashboard-badge mqd-dashboard-badge--${query.status}`}
        >
          {titleCase(query.status)}
        </span>
        <span>{titleCase(query.priority)}</span>
        <span>{titleCase(query.query_type)}</span>
        {query.escalated && (
          <span className="mqd-query-escalated">Escalated</span>
        )}
      </div>
      {isPrivateAdmin && (
        <p className="mqd-confidential-notice">
          The content and conversation of this Private HOD query are
          confidential between the student and concerned HOD. Administrators can
          view participant identities and tracking information for
          administrative monitoring.
        </p>
      )}
      <div
        className={`mqd-detail-grid ${isPrivateAdmin ? "mqd-detail-grid--admin-private" : ""}`}
      >
        {!isPrivateAdmin && (
          <div>
            <Conversation
              query={query}
              user={user}
              text={text}
              setText={setText}
              canRespond={canRespond}
              saving={saving}
              send={send}
            />
          </div>
        )}
        <aside>
          <h3>Query information</h3>
          <div className="mqd-detail-facts">
            <span>
              Student<strong>{query.student?.name || "Not available"}</strong>
            </span>
            <span>
              Scholar number
              <strong>{query.student?.scholar_number || "Not provided"}</strong>
            </span>
            <span>
              Department
              <strong>
                {query.student?.department?.toUpperCase() || "Not available"}
              </strong>
            </span>
            <span>
              Assigned faculty
              <strong>{query.targetFaculty?.name || "Not assigned"}</strong>
            </span>
            <span>
              Concerned HOD
              <strong>
                {query.concernedHod?.name || "Awaiting assignment"}
              </strong>
            </span>
            <span>
              Created
              <strong>{displayDate(query.createdAt, "Not available")}</strong>
            </span>
            <span>
              Record updated
              <strong>{displayDate(query.updatedAt, "Not available")}</strong>
            </span>
            <span>
              First staff response
              <strong>
                {displayDate(query.first_response_at, "Awaiting response")}
              </strong>
            </span>
            <span>
              Resolved
              <strong>
                {displayDate(query.resolved_at, "Not yet resolved")}
              </strong>
            </span>
            <span>
              Closed
              <strong>{displayDate(query.closed_at, "Not yet closed")}</strong>
            </span>
            <span>
              Pending duration
              <strong>{formatDuration(query.pendingDurationMs)}</strong>
            </span>
          </div>
          {query.escalated_at && (
            <p className="mqd-query-escalated">
              Escalated {formatIST(query.escalated_at)}
            </p>
          )}
          {!isPrivateAdmin && nextStatus && (
            <button
              className="mqd-button mqd-button--secondary mqd-button--full"
              type="button"
              disabled={action}
              onClick={changeStatus}
            >
              {action ? "Updating…" : "Change to " + titleCase(nextStatus)}
            </button>
          )}
          {role === "hod" && query.query_type === "specific_faculty" && (
            <HodAssignmentControl
              query={query}
              token={token}
              onReload={onReload}
              onMessage={onMessage}
            />
          )}
        </aside>
      </div>
      <details className="mqd-activity-details">
        <summary>Activity timeline</summary>
        {isPrivateAdmin ? (
          <p className="mqd-confidential-notice">
            Confidential activity details are not available to administrators.
          </p>
        ) : (
          <div className="mqd-timeline">
            {query.history?.length ? (
              query.history.map((event) => (
                <div key={event.id}>
                  <span />
                  <p>
                    <strong>
                      {titleCase(
                        event.action ||
                          event.event_type ||
                          event.event ||
                          "Activity",
                      )}
                    </strong>
                    <small>{formatIST(event.createdAt)}</small>
                  </p>
                </div>
              ))
            ) : (
              <p className="mqd-dashboard-muted">
                No recorded activity history.
              </p>
            )}
          </div>
        )}
      </details>
      {confirmingStatus && (
        <ConfirmDialog
          title="Change query status"
          message={`Change this query to ${titleCase(nextStatus)}?`}
          confirmLabel="Update status"
          pending={action}
          onConfirm={confirmStatus}
          onClose={() => setConfirmingStatus(false)}
        />
      )}
    </Modal>
  );
}
