const router = require('express').Router()
const { Op } = require('sequelize')
const ApiResponse = require('../utils/ApiResponse')
const { Query, QueryResponse, User } = require('../models')
const constants = require('../utils/SystemConstants')
const { validateResponse } = require('../utils/validation')

router.use((req,res,next)=>
{
    if(req.loginuser.role!='hod')
        return res.status(403).json(new ApiResponse(false,"UnAuthorized Access",null,null))
    else    
        next()
})

function departmentStudentInclude(req) {
    return { model: User, as: 'student', where: { department: req.loginuser.department, role: 'student' }, attributes: ['id', 'name', 'email', 'department'] }
}

function queryIncludes(req) {
    return [departmentStudentInclude(req), { model: QueryResponse, as: 'answers', include: [{ model: User, as: 'responder', attributes: ['id', 'name', 'role', 'department'] }] }]
}

router.get('/dashboard', async (req, res) => {
    try {
        const include = [departmentStudentInclude(req)]
        const [students, faculty, total, open, inProgress, resolved, closed] = await Promise.all([
            User.count({ where: { department: req.loginuser.department, role: 'student', active_status: true } }),
            User.count({ where: { department: req.loginuser.department, role: 'faculty', active_status: true } }),
            Query.count({ where: { status: { [Op.ne]: 'deleted' } }, include }),
            Query.count({ where: { status: 'open' }, include }),
            Query.count({ where: { status: 'in_progress' }, include }),
            Query.count({ where: { status: 'resolved' }, include }),
            Query.count({ where: { status: 'closed' }, include }),
        ])
        return res.json(new ApiResponse(true, 'HOD dashboard', { department: req.loginuser.department, students, faculty, total, open, inProgress, resolved, closed }, null))
    } catch (err) {
        console.error(err); return res.status(500).json(new ApiResponse(false, 'Dashboard unavailable', null, null))
    }
})

router.get('/queries', async (req, res) => {
    try {
        const where = {}
        if (req.query.status && constants.queryStatuses.includes(req.query.status)) where.status = req.query.status
        if (req.query.category && constants.queryCategories.includes(req.query.category)) where.category = req.query.category
        if (!where.status) where.status = { [Op.ne]: 'deleted' }
        if (req.query.search) where[Op.or] = [{ subject: { [Op.like]: `%${req.query.search}%` } }, { query_text: { [Op.like]: `%${req.query.search}%` } }]
        const studentWhere = { department: req.loginuser.department, role: 'student' }
        if (req.query.student) studentWhere[Op.or] = [{ name: { [Op.like]: `%${req.query.student}%` } }, { email: { [Op.like]: `%${req.query.student}%` } }]
        const data = await Query.findAll({ where, include: [{ model: User, as: 'student', where: studentWhere, attributes: ['id', 'name', 'email', 'department'] }, { model: QueryResponse, as: 'answers', include: [{ model: User, as: 'responder', attributes: ['id', 'name', 'role', 'department'] }] }], order: [['createdAt', 'DESC']] })
        return res.json(new ApiResponse(true, 'Department queries', data, null))
    } catch (err) {
        console.error(err); return res.status(500).json(new ApiResponse(false, 'Query monitoring unavailable', null, null))
    }
})

router.get('/queries/:qid', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid }, include: queryIncludes(req) })
    if (!query || query.status === 'deleted' || !query.student) return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    return res.json(new ApiResponse(true, 'Query Details', query, null))
})

router.post('/queries/:qid/response', async (req, res) => {
    const validationError = validateResponse(req.body)
    if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null))
    const query = await Query.findOne({ where: { id: req.params.qid }, include: [departmentStudentInclude(req)] })
    if (!query || !query.student || ['closed', 'deleted'].includes(query.status)) return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    try {
        const response = await QueryResponse.create({ response_text: req.body.response_text.trim(), responseby: req.loginuser.userid, query: query.id })
        if (query.status === 'open') await query.update({ status: 'in_progress' })
        return res.status(201).json(new ApiResponse(true, 'HOD response saved', response, null))
    } catch (err) {
        console.error(err); return res.status(500).json(new ApiResponse(false, 'Response not saved', null, null))
    }
})

router.patch('/queries/:qid/status', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid }, include: [departmentStudentInclude(req)] })
    if (!query || !query.student) return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    const allowed = { open: ['in_progress'], in_progress: ['resolved'], resolved: ['in_progress'] }
    if (!allowed[query.status]?.includes(req.body.status)) return res.status(409).json(new ApiResponse(false, 'Invalid query status transition', null, null))
    await query.update({ status: req.body.status, isactive: true })
    return res.json(new ApiResponse(true, 'Query Status Changed !', query, null))
})

router.get('/faculty-activity', async (req, res) => {
    try {
        const responses = await QueryResponse.findAll({ include: [{ model: Query, as: 'queryRecord', include: [departmentStudentInclude(req)] }, { model: User, as: 'responder', where: { department: req.loginuser.department, role: 'faculty' }, attributes: ['id', 'name', 'email'] }] })
        const activity = responses.reduce((list, response) => {
            const faculty = response.responder
            const existing = list.find((item) => item.id === faculty.id)
            if (existing) existing.responses += 1
            else list.push({ id: faculty.id, name: faculty.name, email: faculty.email, responses: 1 })
            return list
        }, [])
        return res.json(new ApiResponse(true, 'Faculty activity', activity.sort((a, b) => b.responses - a.responses), null))
    } catch (err) {
        console.error(err); return res.status(500).json(new ApiResponse(false, 'Faculty activity unavailable', null, null))
    }
})


module.exports  = router
