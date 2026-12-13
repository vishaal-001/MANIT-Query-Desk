const router = require("express").Router();
const { Op, literal } = require("sequelize");
const ApiResponse = require("../utils/ApiResponse");
const {
  Query,
  QueryResponse,
  QueryAssignment,
  User,
  Notification,
} = require("../models");
const constants = require("../utils/SystemConstants");
const { validateQuery, validateResponse } = require("../utils/validation");
const {
  findVisibleQuery,
  queryIncludes,
  visibilityWhere,
  queryTypes,
  priorities,
} = require("../utils/queryAccess");
const {
  notifyUsers,
  departmentStaff,
  history,
} = require("../utils/queryEvents");

const priorityWeight =
  "CASE priority WHEN 'urgent' THEN 4 WHEN 'high' THEN 3 WHEN 'normal' THEN 2 ELSE 1 END";
function orderFor(sort) {
  if (sort === "oldest")
    return [
      ["createdAt", "ASC"],
      ["id", "ASC"],
    ];
  if (sort === "longest_pending")
    return [
      ["createdAt", "ASC"],
      ["id", "ASC"],
    ];
  if (sort === "highest_priority")
    return [
      [literal(priorityWeight), "DESC"],
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ];
  if (sort === "recently_updated")
    return [
      ["updatedAt", "DESC"],
      ["id", "DESC"],
    ];
  return [
    ["createdAt", "DESC"],
    ["id", "DESC"],
  ];
}
function filters(req) {
  const where = { status: { [Op.ne]: "deleted" }, ...visibilityWhere(req) };
  if (constants.queryCategories.includes(req.query.category))
    where.category = req.query.category;
  if (queryTypes.includes(req.query.query_type))
    where.query_type = req.query.query_type;
  if (priorities.includes(req.query.priority))
    where.priority = req.query.priority;
  if (req.query.escalated === "true") where.escalated = true;
  if (req.query.escalated === "false") where.escalated = false;
  if (constants.queryStatuses.includes(req.query.status))
    where.status = req.query.status;
  if (req.query.search)
    where[Op.or] = [
      { subject: { [Op.like]: `%${req.query.search}%` } },
      { query_text: { [Op.like]: `%${req.query.search}%` } },
      { tracking_id: { [Op.like]: `%${req.query.search}%` } },
    ];
  return where;
}
function pendingIndicator(query) {
  const hours = (Date.now() - new Date(query.createdAt).getTime()) / 3600000;
  return hours < 24
    ? "recent"
    : hours < 48
      ? "pending"
      : hours < 72
        ? "attention_required"
        : "overdue";
}
function enrich(query) {
  const data = query.toJSON ? query.toJSON() : query;
  const duration = Date.now() - new Date(data.createdAt).getTime();
  return {
    ...data,
    pendingDurationMs: duration,
    pendingIndicator: pendingIndicator(data),
    originalAgeMs: duration,
  };
}
async function addConcernedHods(rows) {
  const departments = [
    ...new Set(rows.map((row) => row.student?.department).filter(Boolean)),
  ];
  if (!departments.length) return rows;
  const hods = await User.findAll({
    where: {
      department: { [Op.in]: departments },
      role: "hod",
      active_status: true,
    },
    attributes: ["id", "name", "email", "department", "designation"],
  });
  const byDepartment = Object.fromEntries(
    hods.map((hod) => [hod.department, hod.toJSON()]),
  );
  return rows.map((row) => ({
    ...row,
    concernedHod: byDepartment[row.student?.department] || null,
  }));
}

router.get("/faculty-options", async (req, res) => {
  if (req.loginuser.role !== "student")
    return res
      .status(403)
      .json(
        new ApiResponse(
          false,
          "Only students may request faculty options",
          null,
          null,
        ),
      );
  const faculty = await User.findAll({
    where: {
      department: req.loginuser.department,
      role: "faculty",
      active_status: true,
    },
    attributes: ["id", "name", "email"],
    order: [
      ["name", "ASC"],
      ["id", "ASC"],
    ],
  });
  return res.json(new ApiResponse(true, "Faculty options", faculty, null));
});

router.get("/department-faculty", async (req, res) => {
  if (req.loginuser.role !== "hod")
    return res
      .status(403)
      .json(
        new ApiResponse(
          false,
          "Only HODs may access department faculty options",
          null,
          null,
        ),
      );
  const faculty = await User.findAll({
    where: {
      department: req.loginuser.department,
      role: "faculty",
      active_status: true,
    },
    attributes: ["id", "name", "email"],
    order: [
      ["name", "ASC"],
      ["id", "ASC"],
    ],
  });
  return res.json(new ApiResponse(true, "Department faculty", faculty, null));
});

router.get("/dashboard", async (req, res) => {
  const rows = await Query.findAll({
    where: filters(req),
    include: queryIncludes(req, true),
  });
  const now = Date.now();
  const unresolved = rows.filter(
    (q) => !["resolved", "closed"].includes(q.status),
  );
  const firstResponses = rows.filter((q) => q.first_response_at);
  const resolved = rows.filter((q) => q.resolved_at);
  const average = (items, field, fallback) =>
    items.length
      ? Math.round(
          items.reduce(
            (sum, q) =>
              sum +
              (new Date(q[field]).getTime() - new Date(q.createdAt).getTime()),
            0,
          ) / items.length,
        )
      : fallback;
  const department = req.loginuser.department;
  const userWhere = req.loginuser.role === "admin" ? {} : { department };
  const [students, faculty, hods, departments] = await Promise.all([
    User.count({ where: { ...userWhere, role: "student" } }),
    User.count({ where: { ...userWhere, role: "faculty" } }),
    User.count({ where: { ...userWhere, role: "hod" } }),
    User.count({ distinct: true, col: "department" }),
  ]);
  const oldest = unresolved.sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  )[0];
  const oldestPending = oldest ? enrich(oldest) : null;
  if (
    oldestPending &&
    req.loginuser.role === "admin" &&
    oldestPending.query_type === "private_hod"
  ) {
    oldestPending.subject = "[Private HOD query]";
    oldestPending.query_text = "[Private HOD query]";
    delete oldestPending.answers;
  }
  const total = rows.length;
  return res.json(
    new ApiResponse(
      true,
      "Query dashboard",
      {
        total,
        totalQueries: total,
        students,
        faculty,
        hods,
        departments,
        open: rows.filter((q) => q.status === "open").length,
        inProgress: rows.filter((q) => q.status === "in_progress").length,
        resolved: rows.filter((q) => q.status === "resolved").length,
        closed: rows.filter((q) => q.status === "closed").length,
        escalated: rows.filter((q) => q.escalated).length,
        overdue: unresolved.filter((q) => pendingIndicator(q) === "overdue")
          .length,
        averageFirstResponseMs: average(firstResponses, "first_response_at", 0),
        averageResolutionMs: average(resolved, "resolved_at", 0),
        oldestPending,
        now,
      },
      null,
    ),
  );
});

router.get("/", async (req, res) => {
  const includes = queryIncludes(req, req.loginuser.role !== "admin");
  const studentInclude = includes.find((include) => include.as === "student");
  if (
    req.loginuser.role === "admin" &&
    constants.departments.includes(req.query.department)
  ) {
    studentInclude.where = {
      department: req.query.department,
      role: "student",
    };
    studentInclude.required = true;
  }
  if (req.loginuser.role === "hod" && req.query.student) {
    studentInclude.where = {
      department: req.loginuser.department,
      role: "student",
      [Op.or]: [
        { name: { [Op.like]: `%${req.query.student}%` } },
        { email: { [Op.like]: `%${req.query.student}%` } },
      ],
    };
    studentInclude.required = true;
  }
  const rows = await Query.findAll({
    where: filters(req),
    include: includes,
    order: orderFor(req.query.sort),
  });
  const result = (
    await addConcernedHods(rows.map((query) => enrich(query)))
  ).map((data) => {
    if (req.loginuser.role === "admin" && data.query_type === "private_hod") {
      data.query_text = "[Private HOD query]";
      data.answers = [];
      data.subject = "[Private HOD query]";
      data.student = null;
      data.targetFaculty = null;
      data.assignments = [];
      data.history = [];
    }
    return data;
  });
  return res.json(new ApiResponse(true, "Accessible queries", result, null));
});

router.post("/", async (req, res) => {
  if (req.loginuser.role !== "student")
    return res
      .status(403)
      .json(
        new ApiResponse(false, "Only students may submit queries", null, null),
      );
  const validationError = validateQuery(req.body);
  if (validationError)
    return res
      .status(400)
      .json(new ApiResponse(false, validationError, null, null));
  const query_type = req.body.query_type || "public_department";
  const priority = req.body.priority || "normal";
  if (!queryTypes.includes(query_type) || !priorities.includes(priority))
    return res
      .status(400)
      .json(
        new ApiResponse(false, "Invalid query routing or priority", null, null),
      );
  let targetFaculty = null;
  if (query_type === "specific_faculty") {
    targetFaculty = await User.findOne({
      where: {
        id: req.body.target_faculty_id,
        department: req.loginuser.department,
        role: "faculty",
        active_status: true,
      },
    });
    if (!targetFaculty)
      return res
        .status(400)
        .json(
          new ApiResponse(
            false,
            "Select an active faculty member from your department",
            null,
            null,
          ),
        );
  }
  const query = await Query.create({
    subject: req.body.subject.trim(),
    query_text: req.body.query_text.trim(),
    category: req.body.category,
    queryby: req.loginuser.userid,
    status: "open",
    isactive: true,
    query_type,
    priority,
    target_faculty_id: targetFaculty?.id || null,
    escalated: false,
  });
  await query.update({
    tracking_id: `MQD-${new Date(query.createdAt).getUTCFullYear()}-${String(query.id).padStart(4, "0")}`,
  });
  const hod = await User.findOne({
    where: {
      department: req.loginuser.department,
      role: "hod",
      active_status: true,
    },
    attributes: ["id"],
  });
  const recipients =
    query_type === "public_department"
      ? await departmentStaff(req.loginuser.department)
      : hod
        ? [hod.id]
        : [];
  if (targetFaculty) recipients.push(targetFaculty.id);
  await notifyUsers(
    recipients,
    query.id,
    "query_created",
    `New query ${query.tracking_id}`,
  );
  return res
    .status(201)
    .json(new ApiResponse(true, "Query created", query, null));
});

router.get("/notifications/list", async (req, res) => {
  const notifications = await Notification.findAll({
    where: { user_id: req.loginuser.userid },
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],
  });
  return res.json(new ApiResponse(true, "Notifications", notifications, null));
});
router.get("/notifications/unread-count", async (req, res) => {
  const count = await Notification.count({
    where: { user_id: req.loginuser.userid, is_read: false },
  });
  return res.json(
    new ApiResponse(true, "Unread notifications", { count }, null),
  );
});
router.patch("/notifications/:id/read", async (req, res) => {
  const notification = await Notification.findOne({
    where: { id: req.params.id, user_id: req.loginuser.userid },
  });
  if (!notification)
    return res
      .status(404)
      .json(new ApiResponse(false, "Notification not found", null, null));
  await notification.update({ is_read: true });
  return res.json(
    new ApiResponse(true, "Notification marked read", notification, null),
  );
});
router.patch("/notifications/read-all", async (req, res) => {
  await Notification.update(
    { is_read: true },
    { where: { user_id: req.loginuser.userid, is_read: false } },
  );
  return res.json(
    new ApiResponse(true, "Notifications marked read", null, null),
  );
});

router.get("/:id", async (req, res) => {
  const query = await findVisibleQuery(
    req,
    req.params.id,
    req.loginuser.role !== "admin",
  );
  if (!query)
    return res
      .status(404)
      .json(new ApiResponse(false, "Query not found", null, null));
  const data = (await addConcernedHods([enrich(query)]))[0];
  if (req.loginuser.role === "admin" && data.query_type === "private_hod") {
    data.query_text = "[Private HOD query]";
    data.answers = [];
    data.subject = "[Private HOD query]";
    data.student = null;
    data.targetFaculty = null;
    data.assignments = [];
    data.history = [];
  }
  return res.json(new ApiResponse(true, "Query details", data, null));
});

router.post("/:id/messages", async (req, res) => {
  const query = await findVisibleQuery(req, req.params.id, true);
  if (!query)
    return res
      .status(404)
      .json(new ApiResponse(false, "Query not found", null, null));
  const validationError = validateResponse(req.body);
  if (validationError)
    return res
      .status(400)
      .json(new ApiResponse(false, validationError, null, null));
  if (req.loginuser.role === "admin" && query.query_type === "private_hod")
    return res
      .status(403)
      .json(
        new ApiResponse(
          false,
          "Private HOD query content is confidential",
          null,
          null,
        ),
      );
  if (
    req.loginuser.role === "faculty" &&
    query.query_type !== "public_department" &&
    !(
      query.query_type === "specific_faculty" &&
      query.target_faculty_id === req.loginuser.userid
    )
  )
    return res
      .status(403)
      .json(
        new ApiResponse(false, "You cannot respond to this query", null, null),
      );
  if (
    req.loginuser.role === "student" &&
    query.queryby !== req.loginuser.userid
  )
    return res
      .status(403)
      .json(
        new ApiResponse(false, "You cannot respond to this query", null, null),
      );
  const now = new Date();
  const response = await QueryResponse.create({
    response_text: req.body.response_text.trim(),
    responseby: req.loginuser.userid,
    query: query.id,
    sender_role: req.loginuser.role,
  });
  if (!query.first_response_at && req.loginuser.role !== "student")
    await query.update({ first_response_at: now });
  if (query.status === "open" && req.loginuser.role !== "student")
    await query.update({ status: "in_progress" });
  const recipients =
    req.loginuser.role === "student"
      ? await departmentStaff(
          query.student.department,
          query.query_type === "public_department"
            ? ["faculty", "hod"]
            : ["hod"],
        )
      : [query.queryby];
  await notifyUsers(
    recipients,
    query.id,
    "response",
    `New response on ${query.tracking_id}`,
  );
  return res
    .status(201)
    .json(new ApiResponse(true, "Message saved", response, null));
});

router.patch("/:id", async (req, res) => {
  const query = await findVisibleQuery(req, req.params.id, false);
  if (
    !query ||
    req.loginuser.role !== "student" ||
    query.queryby !== req.loginuser.userid ||
    query.status !== "open"
  )
    return res
      .status(409)
      .json(
        new ApiResponse(
          false,
          "Only your open queries can be edited",
          null,
          null,
        ),
      );
  const validationError = validateQuery({
    ...query.toJSON(),
    ...req.body,
    category: req.body.category || query.category,
  });
  if (validationError)
    return res
      .status(400)
      .json(new ApiResponse(false, validationError, null, null));
  await query.update({
    subject: req.body.subject.trim(),
    query_text: req.body.query_text.trim(),
    category: req.body.category || query.category,
  });
  return res.json(new ApiResponse(true, "Query updated", query, null));
});

router.delete("/:id", async (req, res) => {
  const query = await findVisibleQuery(req, req.params.id, false);
  if (
    !query ||
    req.loginuser.role !== "student" ||
    query.queryby !== req.loginuser.userid ||
    query.status !== "open"
  )
    return res
      .status(409)
      .json(
        new ApiResponse(
          false,
          "Only your open queries can be deleted",
          null,
          null,
        ),
      );
  await query.update({ status: "deleted", isactive: false });
  return res.json(new ApiResponse(true, "Query deleted", null, null));
});

router.post("/:id/escalate", async (req, res) => {
  const query = await findVisibleQuery(req, req.params.id, true);
  if (
    !query ||
    req.loginuser.role !== "student" ||
    query.queryby !== req.loginuser.userid
  )
    return res
      .status(403)
      .json(new ApiResponse(false, "Escalation not permitted", null, null));
  if (query.escalated)
    return res
      .status(409)
      .json(new ApiResponse(false, "Query is already escalated", null, null));
  const now = new Date();
  await query.update({ escalated: true, escalated_at: now });
  await history(query.id, req.loginuser.userid, "escalated");
  const hod = await User.findOne({
    where: {
      department: query.student.department,
      role: "hod",
      active_status: true,
    },
    attributes: ["id"],
  });
  if (hod)
    await notifyUsers(
      [hod.id],
      query.id,
      "escalation",
      `Query ${query.tracking_id} was escalated`,
    );
  return res.json(new ApiResponse(true, "Query escalated", query, null));
});

router.patch("/:id/status", async (req, res) => {
  const query = await findVisibleQuery(req, req.params.id, true);
  if (!query)
    return res
      .status(404)
      .json(new ApiResponse(false, "Query not found", null, null));
  if (req.loginuser.role === "admin" && query.query_type === "private_hod")
    return res
      .status(403)
      .json(
        new ApiResponse(
          false,
          "Private HOD query is read-only for administrators",
          null,
          null,
        ),
      );
  const status = req.body.status;
  const isStudent = req.loginuser.role === "student";
  const allowed = isStudent
    ? { resolved: ["closed"], closed: ["open"] }
    : {
        open: ["in_progress"],
        in_progress: ["resolved"],
        resolved: ["in_progress"],
        closed: ["open"],
      };
  if (!allowed[query.status]?.includes(status))
    return res
      .status(409)
      .json(
        new ApiResponse(false, "Invalid query status transition", null, null),
      );
  const now = new Date();
  const updates = { status, isactive: status !== "closed" };
  if (status === "resolved") updates.resolved_at = now;
  if (status === "closed") updates.closed_at = now;
  if (status === "open" && query.status === "closed") updates.reopened_at = now;
  await query.update(updates);
  await history(
    query.id,
    req.loginuser.userid,
    "status_changed",
    query.status,
    status,
  );
  if (status === "resolved" || status === "closed")
    await notifyUsers(
      [query.queryby],
      query.id,
      status,
      `Query ${query.tracking_id} is ${status}`,
    );
  return res.json(new ApiResponse(true, "Query status changed", query, null));
});

router.patch("/:id/assignment", async (req, res) => {
  if (req.loginuser.role !== "hod")
    return res
      .status(403)
      .json(
        new ApiResponse(false, "Only the HOD may reassign queries", null, null),
      );
  const query = await findVisibleQuery(req, req.params.id, true);
  if (!query || query.query_type !== "specific_faculty")
    return res
      .status(409)
      .json(
        new ApiResponse(
          false,
          "Only specific faculty queries may be reassigned",
          null,
          null,
        ),
      );
  const faculty = await User.findOne({
    where: {
      id: req.body.target_faculty_id,
      department: req.loginuser.department,
      role: "faculty",
      active_status: true,
    },
  });
  if (!faculty)
    return res
      .status(400)
      .json(
        new ApiResponse(
          false,
          "Faculty member is not active in this department",
          null,
          null,
        ),
      );
  await query.update({ target_faculty_id: faculty.id });
  await QueryAssignment.create({
    query_id: query.id,
    faculty_id: faculty.id,
    assigned_by: req.loginuser.userid,
    assigned_at: new Date(),
  });
  await history(query.id, req.loginuser.userid, "reassigned", null, null, {
    faculty_id: faculty.id,
  });
  await notifyUsers(
    [faculty.id],
    query.id,
    "reassignment",
    `Query ${query.tracking_id} was assigned to you`,
  );
  return res.json(new ApiResponse(true, "Query reassigned", query, null));
});

module.exports = router;
