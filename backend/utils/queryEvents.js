const { Notification, User, QueryHistory } = require('../models')

async function notifyUsers(userIds, queryId, type, message, extra = {}) {
  const ids = [...new Set(userIds.filter(Boolean).map(Number))]
  if (ids.length) await Notification.bulkCreate(ids.map((user_id) => ({ user_id, query_id: queryId || null, type, message, is_read: false, ...extra })))
}

async function departmentStaff(department, roles = ['faculty', 'hod']) {
  const users = await User.findAll({ where: { department, role: roles, active_status: true }, attributes: ['id'] })
  return users.map((user) => user.id)
}

async function history(query_id, actor_id, action, from_status, to_status, metadata) {
  return QueryHistory.create({ query_id, actor_id, action, from_status, to_status, metadata: metadata || null })
}

module.exports = { notifyUsers, departmentStaff, history }
