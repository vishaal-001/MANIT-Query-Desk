const { Op } = require("sequelize");
const {
  Query,
  QueryResponse,
  QueryAssignment,
  QueryHistory,
  User,
} = require("../models");

const queryStatuses = ["open", "in_progress", "resolved", "closed"];
const queryTypes = ["specific_faculty", "private_hod", "public_department"];
const priorities = ["low", "normal", "high", "urgent"];

function includeFor(role, content = true) {
  const includes = [
    {
      model: User,
      as: "student",
      attributes: ["id", "name", "email", "department"],
    },
    {
      model: User,
      as: "targetFaculty",
      attributes: ["id", "name", "email", "department", "active_status"],
    },
  ];
  if (content)
    includes.push({
      model: QueryResponse,
      as: "answers",
      separate: true,
      order: [["createdAt", "ASC"]],
      include: [
        {
          model: User,
          as: "responder",
          attributes: ["id", "name", "role", "department"],
        },
      ],
    });
  if (content)
    includes.push({
      model: QueryAssignment,
      as: "assignments",
      include: [
        { model: User, as: "faculty", attributes: ["id", "name", "email"] },
      ],
    });
  if (content)
    includes.push({
      model: QueryHistory,
      as: "history",
      order: [["createdAt", "ASC"]],
    });
  return includes;
}

function visibilityWhere(req) {
  const user = req.loginuser;
  if (user.role === "student") return { queryby: user.userid };
  if (user.role === "hod") return {};
  if (user.role === "faculty")
    return {
      [Op.or]: [
        { query_type: "public_department" },
        { query_type: "specific_faculty", target_faculty_id: user.userid },
      ],
    };
  return {};
}

function visibilityInclude(req) {
  const user = req.loginuser;
  const student = {
    model: User,
    as: "student",
    where: ["faculty", "hod"].includes(user.role)
      ? { department: user.department, role: "student" }
      : undefined,
    attributes: ["id", "name", "email", "department", "scholar_number"],
  };
  if (user.role === "student") student.required = false;
  return student;
}

function queryIncludes(req, content = true) {
  const includes = [
    visibilityInclude(req),
    {
      model: User,
      as: "targetFaculty",
      attributes: ["id", "name", "email", "department", "active_status"],
      required: false,
    },
  ];
  if (content)
    includes.push({
      model: QueryResponse,
      as: "answers",
      separate: true,
      order: [["createdAt", "ASC"]],
      include: [
        {
          model: User,
          as: "responder",
          attributes: ["id", "name", "role", "department"],
        },
      ],
    });
  if (content)
    includes.push({
      model: QueryAssignment,
      as: "assignments",
      include: [
        { model: User, as: "faculty", attributes: ["id", "name", "email"] },
      ],
    });
  if (content)
    includes.push({
      model: QueryHistory,
      as: "history",
      order: [["createdAt", "ASC"]],
    });
  return includes;
}

async function findVisibleQuery(req, id, content = true) {
  const where = { id, status: { [Op.ne]: "deleted" }, ...visibilityWhere(req) };
  const query = await Query.findOne({
    where,
    include: queryIncludes(req, content),
  });
  if (!query || (!query.student && req.loginuser.role !== "student"))
    return null;
  if (
    req.loginuser.role === "faculty" &&
    query.student?.department !== req.loginuser.department
  )
    return null;
  if (
    req.loginuser.role === "hod" &&
    query.student?.department !== req.loginuser.department
  )
    return null;
  return query;
}

module.exports = {
  findVisibleQuery,
  queryIncludes,
  visibilityWhere,
  includeFor,
  queryStatuses,
  queryTypes,
  priorities,
};
