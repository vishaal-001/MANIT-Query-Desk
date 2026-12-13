const router = require('express').Router()
const { Op } = require('sequelize')
const ApiResponse = require('../utils/ApiResponse')
const { User, RegistrationApproval, Notification, sequelize } = require('../models')
const constants = require('../utils/SystemConstants')

router.use((req, res, next) => {
  if (!['admin', 'hod'].includes(req.loginuser.role)) return res.status(403).json(new ApiResponse(false, 'Unauthorized access', null, null))
  next()
})

const fields = ['id', 'name', 'email', 'role', 'department', 'employee_id', 'designation', 'registration_status', 'registration_requested_at', 'approval_decided_at', 'rejection_reason', 'approved_by', 'approval_role', 'active_status']

router.get('/', async (req, res) => {
  try {
    const where = { registration_status: { [Op.in]: ['pending_approval', 'approved', 'rejected'] } }
    if (req.loginuser.role === 'hod') { where.role = 'faculty'; where.department = req.loginuser.department } else if (req.query.role && ['faculty', 'hod'].includes(req.query.role)) where.role = req.query.role
    if (req.loginuser.role === 'admin' && constants.departments.includes(req.query.department)) where.department = req.query.department
    if (['pending_approval', 'approved', 'rejected'].includes(req.query.status)) where.registration_status = req.query.status
    if (req.query.search) where[Op.or] = [{ name: { [Op.like]: `%${req.query.search}%` } }, { email: { [Op.like]: `%${req.query.search}%` } }, { employee_id: { [Op.like]: `%${req.query.search}%` } }]
    const rows = await User.findAll({ where, attributes: fields, order: [['registration_requested_at', 'DESC'], ['id', 'DESC']] })
    return res.json(new ApiResponse(true, 'Registration requests', rows, null))
  } catch (error) { console.error(error); return res.status(500).json(new ApiResponse(false, 'Registration requests unavailable', null, null)) }
})

router.get('/pending-count', async (req, res) => {
  const where = { registration_status: 'pending_approval', role: req.loginuser.role === 'hod' ? 'faculty' : { [Op.in]: ['faculty', 'hod'] } }; if (req.loginuser.role === 'hod') where.department = req.loginuser.department
  return res.json(new ApiResponse(true, 'Pending registrations', { count: await User.count({ where }) }, null))
})

router.patch('/:id/decision', async (req, res) => {
  const decision = req.body.decision; const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : ''
  if (!['approved', 'rejected'].includes(decision)) return res.status(400).json(new ApiResponse(false, 'A valid approval decision is required', null, null)); if (decision === 'rejected' && !reason) return res.status(400).json(new ApiResponse(false, 'A rejection reason is required', null, null))
  const transaction = await sequelize.transaction()
  try {
    const applicant = await User.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE })
    if (!applicant || applicant.registration_status !== 'pending_approval') { await transaction.rollback(); return res.status(409).json(new ApiResponse(false, 'This registration request has already been decided', null, null)) }
    if (applicant.role === 'hod' && req.loginuser.role !== 'admin') { await transaction.rollback(); return res.status(403).json(new ApiResponse(false, 'Only administrators may decide HOD requests', null, null)) }
    if (applicant.role === 'faculty' && req.loginuser.role === 'hod' && applicant.department !== req.loginuser.department) { await transaction.rollback(); return res.status(403).json(new ApiResponse(false, 'You may only decide requests from your department', null, null)) }
    const now = new Date(); await applicant.update({ registration_status: decision, active_status: decision === 'approved', approval_decided_at: now, rejection_reason: decision === 'rejected' ? reason : null, approved_by: req.loginuser.userid, approval_role: req.loginuser.role }, { transaction })
    await RegistrationApproval.create({ applicant_id: applicant.id, approver_id: req.loginuser.userid, approver_role: req.loginuser.role, decision, reason: decision === 'rejected' ? reason : null, decided_at: now }, { transaction })
    await Notification.create({ user_id: applicant.id, registration_request_id: applicant.id, type: 'registration_decision', message: `Your registration request was ${decision}.`, is_read: false }, { transaction })
    await transaction.commit()
    return res.json(new ApiResponse(true, `Registration request ${decision}`, applicant.toJSON(), null))
  } catch (error) { await transaction.rollback(); console.error(error); return res.status(500).json(new ApiResponse(false, 'Registration decision failed', null, null)) }
})

router.get('/:id/history', async (req, res) => {
  const applicant = await User.findByPk(req.params.id, { attributes: ['id', 'department', 'role'] }); if (!applicant) return res.status(404).json(new ApiResponse(false, 'Registration request not found', null, null))
  if (req.loginuser.role === 'hod' && (applicant.role !== 'faculty' || applicant.department !== req.loginuser.department)) return res.status(403).json(new ApiResponse(false, 'Unauthorized access', null, null))
  const history = await RegistrationApproval.findAll({ where: { applicant_id: applicant.id }, include: [{ model: User, as: 'approver', attributes: ['id', 'name', 'role'] }], order: [['decided_at', 'DESC']] }); return res.json(new ApiResponse(true, 'Approval history', history, null))
})

module.exports = router
