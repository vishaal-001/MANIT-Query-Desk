const router = require('express').Router()
const { Op } = require('sequelize')
const ApiResponse = require('../utils/ApiResponse')
const { Query, QueryResponse, User } = require('../models')
const constants = require('../utils/SystemConstants')
const { validateResponse } = require('../utils/validation')


router.use((req, res, next) => {
    if (req.loginuser.role !== 'faculty') return res.status(403).json(new ApiResponse(false, 'UnAuthorized Access', null, null))
    next()
})

function departmentScope(req) {
    return { model: User, as: 'student', where: { department: req.loginuser.department, role: 'student' }, attributes: ['id', 'name', 'email', 'department'] }
}

function queryIncludes(req) {
    return [departmentScope(req), { model: QueryResponse, as: 'answers', include: [{ model: User, as: 'responder', attributes: ['id', 'name', 'role'] }] }]
}

router.get('/dashboard', async (req, res) => {
    try {
        const include = [departmentScope(req)]; const visibility = { [Op.or]: [{ query_type: 'public_department' }, { query_type: 'specific_faculty', target_faculty_id: req.loginuser.userid }] }
        const [students, totalQueries, open, inProgress, resolved] = await Promise.all([
            User.count({ where: { department: req.loginuser.department, role: 'student', active_status: true } }),
            Query.count({ where: { ...visibility, status: { [Op.ne]: 'deleted' } }, include }),
            Query.count({ where: { ...visibility, status: 'open' }, include }),
            Query.count({ where: { ...visibility, status: 'in_progress' }, include }),
            Query.count({ where: { ...visibility, status: 'resolved' }, include }),
        ])
        return res.json(new ApiResponse(true, 'Faculty dashboard', { students, totalQueries, open, inProgress, resolved }, null))
    } catch (err) {
        console.error(err)
        return res.status(500).json(new ApiResponse(false, 'Dashboard unavailable', null, null))
    }
})

router.get('/queries', async (req, res) => {
    const where = {}
    if (req.query.status && constants.queryStatuses.includes(req.query.status)) where.status = req.query.status
    if (req.query.category && constants.queryCategories.includes(req.query.category)) where.category = req.query.category
    if (req.query.search) where[Op.or] = [
        { subject: { [Op.like]: `%${req.query.search}%` } },
        { query_text: { [Op.like]: `%${req.query.search}%` } },
    ]
    if (!where.status) where.status = { [Op.ne]: 'deleted' }
    where[Op.and] = [{ [Op.or]: [{ query_type: 'public_department' }, { query_type: 'specific_faculty', target_faculty_id: req.loginuser.userid }] }]
    const data = await Query.findAll({ where, include: queryIncludes(req), order: [['createdAt', 'DESC']] })
    return res.json(new ApiResponse(true, 'Query Records !', data, null))
})

router.get('/queries/:qid', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid, [Op.or]: [{ query_type: 'public_department' }, { query_type: 'specific_faculty', target_faculty_id: req.loginuser.userid }] }, include: queryIncludes(req) })
    if (!query || query.status === 'deleted' || !query.student) return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    return res.json(new ApiResponse(true, 'Query Details', query, null))
})

router.post('/sendanswer/:qid', async (req, res) => {
    const validationError = validateResponse(req.body)
    if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null))
    const query = await Query.findOne({ where: { id: req.params.qid, [Op.or]: [{ query_type: 'public_department' }, { query_type: 'specific_faculty', target_faculty_id: req.loginuser.userid }] }, include: [departmentScope(req)] })
    if (!query || !query.student || ['closed', 'deleted'].includes(query.status)) return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    try {
        const response = await QueryResponse.create({ response_text: req.body.response_text.trim(), responseby: req.loginuser.userid, query: query.id })
        if (query.status === 'open') await query.update({ status: 'in_progress' })
        return res.status(201).json(new ApiResponse(true, 'Answer Saved !', response, null))
    } catch (err) {
        console.error(err)
        return res.status(500).json(new ApiResponse(false, 'Answer Not Saved !', null, null))
    }
})

router.patch('/queries/:qid/status', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid, [Op.or]: [{ query_type: 'public_department' }, { query_type: 'specific_faculty', target_faculty_id: req.loginuser.userid }] }, include: [departmentScope(req)] })
    if (!query || !query.student) return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    const allowed = { open: ['in_progress'], in_progress: ['resolved'], resolved: ['in_progress'] }
    if (!allowed[query.status]?.includes(req.body.status)) return res.status(409).json(new ApiResponse(false, 'Invalid query status transition', null, null))
    await query.update({ status: req.body.status, isactive: req.body.status !== 'closed' })
    return res.json(new ApiResponse(true, 'Query Status Changed !', query, null))
})

module.exports = router
