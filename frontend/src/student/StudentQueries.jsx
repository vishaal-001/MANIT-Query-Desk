import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import webService from "../services/WebService";
import { DashboardError, DashboardHeader } from "../shared/DashboardWidgets";
import { QueryFilters, QueryList } from "../shared/QueryComponents";
import { categories, priorities, types } from "../shared/QueryConstants";
import { ConfirmDialog } from "../shared/ActionDialogs";
import { useToast } from "../shared/ToastProvider";

const emptyForm = {
  subject: "",
  query_text: "",
  category: "academic",
  query_type: "public_department",
  target_faculty_id: "",
  priority: "normal",
};

export default function StudentQueries() {
  const user = useSelector((store) => store.userinfo.value);
  const [queries, setQueries] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    status: "",
    query_type: "",
    priority: "",
    escalated: "",
    sort: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletePending, setDeletePending] = useState(false);
  const { notify } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value),
    );
    const response = await webService.getCallWithToken(
      `${webService.URLS.STUD_QUERIES}?${params}`,
      user.token,
    );
    if (response.status) setQueries(response.data || []);
    else setMessage(response.msg);
    setLoading(false);
  }, [filters, user.token]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    webService
      .getCallWithToken(webService.URLS.FACULTY_OPTIONS, user.token)
      .then((response) => response.status && setFaculty(response.data || []));
  }, [user.token]);

  const edit = (query) => {
    setEditingId(query.id);
    setForm({
      subject: query.subject || "",
      query_text: query.query_text || "",
      category: query.category || "academic",
      query_type: query.query_type || "public_department",
      target_faculty_id: query.target_faculty_id || "",
      priority: query.priority || "normal",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const remove = (id) => setDeleteTarget(id);
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletePending(true);
    const response = await webService.deleteCallWithToken(
      webService.URLS.STUDENT_DELETE(deleteTarget),
      user.token,
    );
    setDeletePending(false);
    setDeleteTarget(null);
    notify(response.msg, response.status ? "success" : "error");
    if (response.status) load();
  };
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const response = editingId
      ? await webService.patchCallWithToken(
          webService.URLS.STUDENT_UPDATE(editingId),
          form,
          user.token,
        )
      : await webService.postCallWithToken(
          webService.URLS.ASK_QUERY,
          form,
          user.token,
        );
    setSaving(false);
    if (response.status) {
      notify(
        editingId
          ? "Query updated successfully."
          : `Query submitted successfully. Tracking ID: ${response.data?.tracking_id || "generated"}.`,
        "success",
        7000,
      );
      setForm(emptyForm);
      setEditingId(null);
      load();
    } else notify(response.msg, "error", 7000);
  };

  return (
    <div className="mqd-query-page">
      <DashboardHeader
        eyebrow="Student queries"
        title={editingId ? "Edit your query" : "Raise a new query"}
        description="Choose the right routing level and provide enough detail for an authorized response."
        user={user}
        action={
          <Link className="mqd-button mqd-button--secondary" to="/student/home">
            Back to dashboard
          </Link>
        }
      />
      <DashboardError message={message} />
      <section className="mqd-query-form-panel">
        <form onSubmit={submit}>
          <div className="mqd-query-form-grid">
            <div className="mqd-form-field">
              <label htmlFor="query-subject">Subject</label>
              <input
                id="query-subject"
                value={form.subject}
                maxLength={150}
                required
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>
            <div className="mqd-form-field">
              <label htmlFor="query-category">Category</label>
              <select
                id="query-category"
                value={form.category}
                required
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.filter(Boolean).map((value) => (
                  <option key={value} value={value}>
                    {value[0].toUpperCase() + value.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="mqd-form-field">
              <label htmlFor="query-priority">Priority</label>
              <select
                id="query-priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {priorities.filter(Boolean).map((value) => (
                  <option key={value} value={value}>
                    {value[0].toUpperCase() + value.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="mqd-form-field">
              <label htmlFor="query-type">Routing type</label>
              <select
                id="query-type"
                value={form.query_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    query_type: e.target.value,
                    target_faculty_id: "",
                  })
                }
              >
                {types.filter(Boolean).map((value) => (
                  <option key={value} value={value}>
                    {value === "specific_faculty"
                      ? "Specific Faculty"
                      : value === "private_hod"
                        ? "Private HOD"
                        : "Public Department"}
                  </option>
                ))}
              </select>
            </div>
            {form.query_type === "specific_faculty" && (
              <div className="mqd-form-field">
                <label htmlFor="query-faculty">Faculty member</label>
                <select
                  id="query-faculty"
                  required
                  value={form.target_faculty_id}
                  onChange={(e) =>
                    setForm({ ...form, target_faculty_id: e.target.value })
                  }
                >
                  <option value="">Select an active faculty member</option>
                  {faculty.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="mqd-routing-help">
              <strong>
                {form.query_type === "specific_faculty"
                  ? "Specific Faculty"
                  : form.query_type === "private_hod"
                    ? "Private HOD"
                    : "Public Department"}
              </strong>
              <p>
                {form.query_type === "specific_faculty"
                  ? "Visible to the selected faculty member and your department HOD."
                  : form.query_type === "private_hod"
                    ? "Confidential communication between you and your department HOD."
                    : "Visible to authorized faculty and HOD staff in your department, not other students."}
              </p>
            </div>
            <div className="mqd-form-field mqd-query-description-field">
              <label htmlFor="query-description">
                Detailed query description
              </label>
              <textarea
                id="query-description"
                rows="6"
                maxLength={5000}
                required
                value={form.query_text}
                onChange={(e) =>
                  setForm({ ...form, query_text: e.target.value })
                }
              />
            </div>
          </div>
          <div className="mqd-dashboard-actions">
            <button
              className="mqd-button mqd-button--primary"
              disabled={saving}
            >
              {saving
                ? "Submitting…"
                : editingId
                  ? "Update query"
                  : "Submit query"}
            </button>
            {editingId && (
              <button
                type="button"
                className="mqd-button mqd-button--secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>
      <section className="mqd-query-section">
        <div className="mqd-module-heading">
          <div>
            <p className="mqd-eyebrow">Your records</p>
            <h2>Query history</h2>
          </div>
        </div>
        <QueryFilters
          filters={filters}
          setFilters={setFilters}
          onClear={() =>
            setFilters({
              search: "",
              category: "",
              status: "",
              query_type: "",
              priority: "",
              escalated: "",
              sort: "",
            })
          }
        />
        <QueryList
          queries={queries}
          loading={loading}
          role="student"
          token={user.token}
          onReload={load}
          onEdit={edit}
          onDelete={remove}
        />
      </section>
      {deleteTarget && (
        <ConfirmDialog
          title="Delete query"
          message="Delete this open query? This action cannot be undone."
          confirmLabel="Delete query"
          destructive
          pending={deletePending}
          onConfirm={confirmDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
