const router = require('express').Router()
const { Op } = require('sequelize')
const bcrypt = require('bcryptjs')
const ApiResponse = require('../utils/ApiResponse')
const { Query, QueryResponse, User } = require('../models')
const constants = require('../utils/SystemConstants')
const { validateRegistration } = require('../utils/validation')
const { queryTypes, priorities } = require('../utils/queryAccess')

router.use((req,res,next)=>
{
    if(req.loginuser.role!='admin')
        return res.status(403).json(new ApiResponse(false,"UnAuthorized Access",null,null))
    else    
        next()
})

const publicUserAttributes = ['id', 'name', 'email', 'role', 'department', 'active_status', 'createdAt', 'updatedAt']
const responseInclude = { model: QueryResponse, as: 'answers', include: [{ model: User, as: 'responder', attributes: ['id', 'name', 'role', 'department'] }] }
const studentInclude = { model: User, as: 'student', attributes: ['id', 'name', 'email', 'department', 'scholar_number', 'active_status'] }

async function addConcernedHods(rows) {
    const departments = [...new Set(rows.map((row) => row.student?.department).filter(Boolean))]
    const hods = await User.findAll({ where: { role: 'hod', active_status: true, department: { [Op.in]: departments } }, attributes: ['id', 'name', 'email', 'department', 'designation'] })
    const byDepartment = Object.fromEntries(hods.map((hod) => [hod.department, hod.toJSON()]))
    return rows.map((row) => ({ ...row, concernedHod: byDepartment[row.student?.department] || null }))
}

function enrichAdminQuery(data) {
    const duration = Date.now() - new Date(data.createdAt).getTime()
    const hours = duration / 3600000
    return { ...data, pendingDurationMs: duration, pendingIndicator: hours < 24 ? 'recent' : hours < 48 ? 'pending' : hours < 72 ? 'attention_required' : 'overdue' }
}

router.get('/dashboard', async (req, res) => {
    try {
        const [users, students, faculty, hods, departments, totalQueries, open, inProgress, resolved, closed] = await Promise.all([
            User.count(), User.count({ where: { role: 'student' } }), User.count({ where: { role: 'faculty' } }), User.count({ where: { role: 'hod' } }), User.count({ distinct: true, col: 'department' }),
            Query.count({ where: { status: { [Op.ne]: 'deleted' } } }), Query.count({ where: { status: 'open' } }), Query.count({ where: { status: 'in_progress' } }), Query.count({ where: { status: 'resolved' } }), Query.count({ where: { status: 'closed' } }),
        ])
        const rows = await Query.findAll({ where: { status: { [Op.ne]: 'deleted' } }, attributes: ['status'], include: [{ model: User, as: 'student', attributes: ['department'] }] })
        const byDepartment = {}
        rows.forEach((row) => { const department = row.student?.department; if (!department) return; byDepartment[department] ||= { department, total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0 }; byDepartment[department].total += 1; if (row.status === 'in_progress') byDepartment[department].inProgress += 1; else byDepartment[department][row.status] = (byDepartment[department][row.status] || 0) + 1 })
        return res.json(new ApiResponse(true, 'Admin dashboard', { users, students, faculty, hods, departments, totalQueries, open, inProgress, resolved, closed, byDepartment: Object.values(byDepartment) }, null))
    } catch (err) { console.error(err); return res.status(500).json(new ApiResponse(false, 'Dashboard unavailable', null, null)) }
})

router.get('/users', async (req, res) => {
    const where = {}
    if (req.query.role && constants.roles.includes(req.query.role)) where.role = req.query.role
    if (req.query.department && constants.departments.includes(req.query.department)) where.department = req.query.department
    if (req.query.active_status === 'true' || req.query.active_status === 'false') where.active_status = req.query.active_status === 'true'
    if (req.query.search) where[Op.or] = [{ name: { [Op.like]: `%${req.query.search}%` } }, { email: { [Op.like]: `%${req.query.search}%` } }]
    const users = await User.findAll({ where, attributes: publicUserAttributes, order: [['createdAt', 'DESC']] })
    return res.json(new ApiResponse(true, 'Users', users, null))
})

router.post('/users', async (req, res) => {
    const validationError = validateRegistration(req.body)
    if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null))
    if (!['faculty', 'hod'].includes(req.body.role)) return res.status(400).json(new ApiResponse(false, 'Administrators may create faculty or HOD accounts only', null, null))
    try {
        const password = await bcrypt.hash(req.body.password, 12)
        const user = await User.create({ name: req.body.name.trim(), email: req.body.email.trim().toLowerCase(), password, department: req.body.department, role: req.body.role, active_status: true })
        const safeUser = await User.findByPk(user.id, { attributes: publicUserAttributes })
        return res.status(201).json(new ApiResponse(true, 'User created', safeUser, null))
    } catch (err) { if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json(new ApiResponse(false, 'Email is already registered', null, null)); console.error(err); return res.status(500).json(new ApiResponse(false, 'User not created', null, null)) }
})

router.patch('/users/:id', async (req, res) => {
    const user = await User.findByPk(req.params.id)
    if (!user) return res.status(404).json(new ApiResponse(false, 'User not found', null, null))
    if (Number(req.params.id) === Number(req.loginuser.userid) && (req.body.active_status === false || req.body.role === 'admin' && req.body.role !== user.role)) return res.status(409).json(new ApiResponse(false, 'Administrators cannot deactivate or change their own account', null, null))
    if (req.body.role && req.body.role !== user.role) return res.status(403).json(new ApiResponse(false, 'Role changes are not permitted here', null, null))
    const updates = {}
    if (typeof req.body.name === 'string' && req.body.name.trim()) updates.name = req.body.name.trim()
    if (typeof req.body.email === 'string' && req.body.email.trim()) updates.email = req.body.email.trim().toLowerCase()
    if (constants.departments.includes(req.body.department)) updates.department = req.body.department
    if (typeof req.body.active_status === 'boolean') updates.active_status = req.body.active_status
    try { await user.update(updates); const safeUser = await User.findByPk(user.id, { attributes: publicUserAttributes }); return res.json(new ApiResponse(true, 'User updated', safeUser, null)) }
    catch (err) { if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json(new ApiResponse(false, 'Email is already registered', null, null)); console.error(err); return res.status(500).json(new ApiResponse(false, 'User not updated', null, null)) }
})

router.get('/queries', async (req, res) => {
    const where = {}
    if (req.query.status && constants.queryStatuses.includes(req.query.status)) where.status = req.query.status
    if (req.query.category && constants.queryCategories.includes(req.query.category)) where.category = req.query.category
    if (req.query.query_type && queryTypes.includes(req.query.query_type)) where.query_type = req.query.query_type
    if (req.query.priority && priorities.includes(req.query.priority)) where.priority = req.query.priority
    if (req.query.escalated === 'true' || req.query.escalated === 'false') where.escalated = req.query.escalated === 'true'
    if (!where.status) where.status = { [Op.ne]: 'deleted' }
    if (req.query.search) where[Op.or] = [{ subject: { [Op.like]: `%${req.query.search}%` } }, { query_text: { [Op.like]: `%${req.query.search}%` } }, { tracking_id: { [Op.like]: `%${req.query.search}%` } }]
    const scopedStudentInclude = { ...studentInclude }
    if (req.query.department && constants.departments.includes(req.query.department)) { scopedStudentInclude.where = { department: req.query.department, role: 'student' }; scopedStudentInclude.required = true }
    const order = req.query.sort === 'oldest' || req.query.sort === 'longest_pending' ? [['createdAt', 'ASC'], ['id', 'ASC']] : req.query.sort === 'recently_updated' ? [['updatedAt', 'DESC'], ['id', 'DESC']] : [['createdAt', 'DESC'], ['id', 'DESC']]
    const queries = await Query.findAll({ where, include: [scopedStudentInclude, responseInclude], order })
    const safeQueries = (await addConcernedHods(queries.map((query) => enrichAdminQuery(query.toJSON())))).map((data) => { if (data.query_type === 'private_hod') { data.subject = '[Private HOD query]'; data.query_text = '[Private HOD query]'; data.answers = []; data.history = [] } return data })
    return res.json(new ApiResponse(true, 'System queries', safeQueries, null))
})

router.get('/queries/:qid', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid }, include: [studentInclude, responseInclude] })
    if (!query || query.status === 'deleted') return res.status(404).json(new ApiResponse(false, 'Query not found', null, null))
    let data = (await addConcernedHods([enrichAdminQuery(query.toJSON())]))[0]
    if (data.query_type === 'private_hod') { data.subject = '[Private HOD query]'; data.query_text = '[Private HOD query]'; data.answers = []; data.history = [] }
    return res.json(new ApiResponse(true, 'Query details', data, null))
})


module.exports  = router
