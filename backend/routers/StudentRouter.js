const router = require('express').Router()
const ApiResponse = require('../utils/ApiResponse')
const { Query, QueryResponse, Document, User } = require('../models')
const { Op } = require('sequelize')
const { validateQuery } = require('../utils/validation')

const queryIncludes = [{
    model: QueryResponse,
    as: 'answers',
    include: [{ model: User, as: 'responder', attributes: ['id', 'name', 'role'] }],
}]

router.use((req, res, next) => {
    if (req.loginuser.role !== 'student') return res.status(403).json(new ApiResponse(false, 'UnAuthorized Access', null, null))
    next()
})

router.get('/dashboard', async (req, res) => {
    try {
        const base = { queryby: req.loginuser.userid }
        const [total, open, inProgress, resolved, closed] = await Promise.all([
            Query.count({ where: { ...base, status: { [Op.ne]: 'deleted' } } }),
            Query.count({ where: { ...base, status: 'open' } }),
            Query.count({ where: { ...base, status: 'in_progress' } }),
            Query.count({ where: { ...base, status: 'resolved' } }),
            Query.count({ where: { ...base, status: 'closed' } }),
        ])
        return res.json(new ApiResponse(true, 'Student dashboard', { total, open, inProgress, resolved, closed }, null))
    } catch (err) {
        console.error(err)
        return res.status(500).json(new ApiResponse(false, 'Dashboard unavailable', null, null))
    }
})

router.post('/askquery', async (req, res) => {
    try {
        const validationError = validateQuery(req.body)
        if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null))
        const query = await Query.create({
            subject: req.body.subject.trim(), query_text: req.body.query_text.trim(), category: req.body.category,
            queryby: req.loginuser.userid, status: 'open', isactive: true, query_type: 'public_department', priority: 'normal', escalated: false,
        })
        await query.update({ tracking_id: `MQD-${new Date(query.createdAt).getUTCFullYear()}-${String(query.id).padStart(4, '0')}` })
        return res.status(201).json(new ApiResponse(true, 'Query Saved !', query, null))
    } catch (err) {
        console.error(err)
        return res.status(500).json(new ApiResponse(false, 'Query Not Saved !', null, null))
    }
})

router.get('/myqueries', async (req, res) => {
    try {
        const data = await Query.findAll({
            where: { queryby: req.loginuser.userid, status: { [Op.ne]: 'deleted' } },
            include: queryIncludes, order: [['createdAt', 'DESC']],
        })
        return res.json(new ApiResponse(true, 'Query Records !', data, null))
    } catch (err) {
        console.error(err)
        return res.status(500).json(new ApiResponse(false, 'Query records unavailable', null, null))
    }
})

router.get('/queries/:qid', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid, queryby: req.loginuser.userid }, include: queryIncludes })
    if (!query || query.status === 'deleted') return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    return res.json(new ApiResponse(true, 'Query Details', query, null))
})

router.patch('/queries/:qid', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid, queryby: req.loginuser.userid } })
    if (!query || query.status !== 'open') return res.status(409).json(new ApiResponse(false, 'Only open queries can be edited', null, null))
    const validationError = validateQuery({ ...query.toJSON(), ...req.body, category: req.body.category || query.category })
    if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null))
    await query.update({ subject: req.body.subject.trim(), query_text: req.body.query_text.trim(), category: req.body.category || query.category })
    return res.json(new ApiResponse(true, 'Query Updated', query, null))
})

router.delete('/queries/:qid', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid, queryby: req.loginuser.userid } })
    if (!query || query.status !== 'open') return res.status(409).json(new ApiResponse(false, 'Only open queries can be deleted', null, null))
    await query.update({ status: 'deleted', isactive: false })
    return res.json(new ApiResponse(true, 'Query Deleted', null, null))
})

router.patch('/queries/:qid/status', async (req, res) => {
    const query = await Query.findOne({ where: { id: req.params.qid, queryby: req.loginuser.userid } })
    if (!query || query.status === 'deleted') return res.status(404).json(new ApiResponse(false, 'Query Not Found !', null, null))
    const transitions = { resolved: 'closed', closed: 'open' }
    if (transitions[query.status] !== req.body.status) return res.status(409).json(new ApiResponse(false, 'Invalid query status transition', null, null))
    await query.update({ status: req.body.status, isactive: req.body.status !== 'closed' })
    return res.json(new ApiResponse(true, 'Query Status Changed !', query, null))
})

router.get('/docslist', async (req, res) => {
    const list = await Document.findAll({ where: { isapproved: true }, order: [['createdAt', 'DESC']] })
    return res.json(new ApiResponse(true, 'Document Records !', list, null))
})

module.exports = router
