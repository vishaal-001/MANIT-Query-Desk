const router = require('express').Router()
const crypto = require('crypto')
const { User, OtpChallenge, RegistrationApproval, Notification } = require('../models')
const ApiResponse = require('../utils/ApiResponse')
const constants = require('../utils/SystemConstants')
const { generateToken } = require('../utils/JWTConfig')
const bcrypt = require('bcryptjs')
const { rateLimit } = require('express-rate-limit')
const { validateRoleRegistration, normalizeEmail, isOfficialStudentEmail } = require('../utils/validation')
const { sendVerificationEmail } = require('../utils/emailService')

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: new ApiResponse(false, 'Too many login attempts. Try again later.', null, null) })
const otpLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false, message: new ApiResponse(false, 'Too many verification requests. Try again later.', null, null) })
const publicUserFields = ['id', 'name', 'email', 'role', 'department', 'active_status', 'registration_status', 'registration_requested_at', 'approval_decided_at', 'rejection_reason', 'employee_id', 'designation', 'scholar_number', 'email_verified', 'email_verified_at', 'createdAt']

function hashOtp(otp) { return crypto.createHmac('sha256', process.env.JWT_SECRET || 'development-otp-key').update(otp).digest('hex') }
function randomToken() { return crypto.randomBytes(32).toString('hex') }
function safeUser(user) { return user ? user.toJSON ? user.toJSON() : user : null }

async function notifyApprovers(applicant) {
  const approvers = await User.findAll({ where: { active_status: true, role: ['admin', 'hod'] }, attributes: ['id', 'role', 'department'], order: [['id', 'ASC']] })
  const recipients = approvers.filter((user) => user.role === 'admin' || (user.role === 'hod' && applicant.role === 'faculty' && user.department === applicant.department))
  const rows = []
  for (const recipient of recipients) {
    const exists = await Notification.findOne({ where: { user_id: recipient.id, registration_request_id: applicant.id, type: 'registration_request' } })
    if (!exists) rows.push({ user_id: recipient.id, registration_request_id: applicant.id, type: 'registration_request', message: `New ${applicant.role} registration request`, is_read: false })
  }
  if (rows.length) await Notification.bulkCreate(rows)
}

router.post('/register/request-otp', otpLimiter, async (req, res) => {
  try {
    const body = { ...req.body, role: 'student', confirmPassword: req.body.password, scholar_number: req.body.scholar_number || 'pending' }
    const validationError = validateRoleRegistration(body)
    if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null))
    const email = normalizeEmail(body.email)
    const existing = await User.findOne({ where: { email } })
    const now = new Date()
    const passwordHash = await bcrypt.hash(body.password, 12)
    let user
    let createdUser = false
    if (existing) {
      if (existing.role !== 'student' || existing.email_verified || existing.registration_status !== 'email_verification_pending') return res.status(409).json(new ApiResponse(false, 'Email is already registered.', null, null))
      const latestChallenge = await OtpChallenge.findOne({ where: { email, verified_at: null, invalidated_at: null }, order: [['createdAt', 'DESC']] })
      if (latestChallenge && now < latestChallenge.resend_available_at) return res.status(429).json(new ApiResponse(false, 'Please wait before requesting another verification code.', { retry_after_seconds: Math.ceil((latestChallenge.resend_available_at - now) / 1000) }, null))
      const suppliedToken = typeof req.body.registration_token === 'string' ? req.body.registration_token : ''
      const tokenMatches = suppliedToken && await OtpChallenge.findOne({ where: { email, registration_token: suppliedToken, verified_at: null, invalidated_at: null } })
      const updates = { active_status: false, email_verified: false, registration_status: 'email_verification_pending', registration_requested_at: now }
      if (tokenMatches) Object.assign(updates, { name: body.name.trim(), department: body.department, scholar_number: body.scholar_number.trim() })
      user = await existing.update(updates)
    } else {
      user = await User.create({ name: body.name.trim(), email, password: passwordHash, department: body.department, role: 'student', scholar_number: body.scholar_number.trim(), active_status: false, email_verified: false, registration_status: 'email_verification_pending', registration_requested_at: now })
      createdUser = true
    }
    await OtpChallenge.update({ invalidated_at: now }, { where: { email, invalidated_at: null } })
    const otp = String(crypto.randomInt(100000, 1000000))
    const challenge = await OtpChallenge.create({ email, registration_token: randomToken(), otp_hash: hashOtp(otp), purpose: 'registration', pending_password_hash: passwordHash, expires_at: new Date(now.getTime() + 5 * 60 * 1000), resend_available_at: new Date(now.getTime() + 60 * 1000), attempts: 0 })
    try { const delivery = await sendVerificationEmail(email, otp); if (!delivery.delivered || delivery.mode !== 'smtp') throw new Error('SMTP_DELIVERY_NOT_CONFIRMED') } catch (error) { console.error('OTP email delivery failed', { code: error.code || error.message, responseCode: error.responseCode || null }); await challenge.destroy(); if (createdUser) await user.destroy(); return res.status(503).json(new ApiResponse(false, 'Email delivery failed. No verification code was sent.', null, null)) }
    const data = { email, registration_token: challenge.registration_token, expires_in_seconds: 300, resend_after_seconds: 60, delivery_mode: 'smtp' }
    return res.status(201).json(new ApiResponse(true, 'Verification code sent', data, null))
  } catch (error) { if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json(new ApiResponse(false, 'Email is already registered.', null, null)); console.error(error); return res.status(500).json(new ApiResponse(false, 'Unable to start verification.', null, null)) }
})

router.post('/register/resend-otp', otpLimiter, async (req, res) => {
  const email = normalizeEmail(req.body.email); const token = req.body.registration_token
  if (!isOfficialStudentEmail(email) || typeof token !== 'string') return res.status(400).json(new ApiResponse(false, 'A valid verification request is required.', null, null))
  const challenge = await OtpChallenge.findOne({ where: { email, registration_token: token, purpose: 'registration', invalidated_at: null, verified_at: null }, order: [['createdAt', 'DESC']] })
  if (!challenge) return res.status(404).json(new ApiResponse(false, 'Verification request not found.', null, null))
  if (new Date() < challenge.resend_available_at) return res.status(429).json(new ApiResponse(false, 'Please wait before requesting another code.', { retry_after_seconds: Math.ceil((challenge.resend_available_at - new Date()) / 1000) }, null))
  const now = new Date(); const otp = String(crypto.randomInt(100000, 1000000))
  await OtpChallenge.update({ invalidated_at: now }, { where: { email, registration_token: token, verified_at: null } })
  const replacement = await OtpChallenge.create({ email, registration_token: token, purpose: 'registration', pending_password_hash: challenge.pending_password_hash, otp_hash: hashOtp(otp), expires_at: new Date(now.getTime() + 5 * 60 * 1000), resend_available_at: new Date(now.getTime() + 60 * 1000), attempts: 0 })
  try { const delivery = await sendVerificationEmail(email, otp); if (!delivery.delivered || delivery.mode !== 'smtp') throw new Error('SMTP_DELIVERY_NOT_CONFIRMED') } catch (error) { console.error('OTP email resend failed', { code: error.code || error.message, responseCode: error.responseCode || null }); await replacement.destroy(); return res.status(503).json(new ApiResponse(false, 'Email delivery failed. No verification code was sent.', null, null)) }
  const data = { email, registration_token: token, expires_in_seconds: 300, resend_after_seconds: 60, delivery_mode: 'smtp' }
  return res.json(new ApiResponse(true, 'A new verification code was sent', data, null))
})

router.post('/register/verify-otp', otpLimiter, async (req, res) => {
  const email = normalizeEmail(req.body.email); const token = req.body.registration_token; const otp = String(req.body.otp || '').trim()
  if (!isOfficialStudentEmail(email) || typeof token !== 'string' || !/^\d{6}$/.test(otp)) return res.status(400).json(new ApiResponse(false, 'Enter a valid six-digit verification code.', null, null))
  const challenge = await OtpChallenge.findOne({ where: { email, registration_token: token, purpose: 'registration', invalidated_at: null, verified_at: null }, order: [['createdAt', 'DESC']] })
  if (!challenge) return res.status(400).json(new ApiResponse(false, 'Verification code is invalid or expired.', null, null))
  if (challenge.attempts >= 5) return res.status(429).json(new ApiResponse(false, 'Maximum verification attempts reached. Request a new code.', null, null))
  if (new Date() > challenge.expires_at) return res.status(400).json(new ApiResponse(false, 'Verification code has expired. Request a new code.', null, null))
  const expected = Buffer.from(challenge.otp_hash); const actual = Buffer.from(hashOtp(otp)); const valid = expected.length === actual.length && crypto.timingSafeEqual(expected, actual)
  if (!valid) { await challenge.increment('attempts'); return res.status(400).json(new ApiResponse(false, 'Incorrect verification code.', null, null)) }
  const user = await User.findOne({ where: { email, role: 'student', registration_status: 'email_verification_pending' } }); if (!user) return res.status(409).json(new ApiResponse(false, 'Registration request is no longer available.', null, null))
  const now = new Date(); const updates = { email_verified: true, email_verified_at: now, active_status: true, registration_status: 'approved', approval_decided_at: now }; if (challenge.pending_password_hash) updates.password = challenge.pending_password_hash; await challenge.update({ verified_at: now, pending_password_hash: null }); await user.update(updates)
  return res.json(new ApiResponse(true, 'Email verified. Registration is complete.', null, null))
})

router.post('/password-reset/request', otpLimiter, async (req, res) => {
  const email = normalizeEmail(req.body.email); const generic = new ApiResponse(true, 'If the account is eligible, a verification code has been sent.', null, null)
  if (!email || !isOfficialStudentEmail(email)) return res.json(generic)
  const user = await User.findOne({ where: { email, role: 'student', active_status: true, email_verified: true, registration_status: 'approved' } })
  if (!user) return res.json(generic)
  const now = new Date(); await OtpChallenge.update({ invalidated_at: now }, { where: { email, purpose: 'password_reset', invalidated_at: null, verified_at: null } })
  const otp = String(crypto.randomInt(100000, 1000000)); const challenge = await OtpChallenge.create({ email, registration_token: randomToken(), purpose: 'password_reset', otp_hash: hashOtp(otp), expires_at: new Date(now.getTime() + 5 * 60 * 1000), resend_available_at: new Date(now.getTime() + 60 * 1000), attempts: 0 })
  try { const delivery = await sendVerificationEmail(email, otp); if (!delivery.delivered || delivery.mode !== 'smtp') throw new Error('SMTP_DELIVERY_NOT_CONFIRMED') } catch (error) { console.error('Password reset email failed', { code: error.code || error.message, responseCode: error.responseCode || null }); await challenge.destroy(); return res.status(503).json(new ApiResponse(false, 'Password reset email delivery failed.', null, null)) }
  return res.status(201).json(new ApiResponse(true, 'Password reset verification code sent.', { email, registration_token: challenge.registration_token, expires_in_seconds: 300, resend_after_seconds: 60 }, null))
})

router.post('/password-reset/verify', otpLimiter, async (req, res) => {
  const email = normalizeEmail(req.body.email); const token = req.body.registration_token; const otp = String(req.body.otp || '').trim(); const newPassword = req.body.new_password
  if (!isOfficialStudentEmail(email) || typeof token !== 'string' || !/^\d{6}$/.test(otp) || typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128 || newPassword !== req.body.confirm_password) return res.status(400).json(new ApiResponse(false, 'Valid email, OTP, and matching password are required.', null, null))
  const challenge = await OtpChallenge.findOne({ where: { email, registration_token: token, purpose: 'password_reset', invalidated_at: null, verified_at: null }, order: [['createdAt', 'DESC']] })
  if (!challenge) return res.status(400).json(new ApiResponse(false, 'Verification code is invalid or expired.', null, null)); if (challenge.attempts >= 5) return res.status(429).json(new ApiResponse(false, 'Maximum verification attempts reached. Request a new code.', null, null)); if (new Date() > challenge.expires_at) return res.status(400).json(new ApiResponse(false, 'Verification code has expired. Request a new code.', null, null))
  const expected = Buffer.from(challenge.otp_hash); const actual = Buffer.from(hashOtp(otp)); if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) { await challenge.increment('attempts'); return res.status(400).json(new ApiResponse(false, 'Incorrect verification code.', null, null)) }
  const user = await User.findOne({ where: { email, role: 'student', active_status: true, email_verified: true, registration_status: 'approved' } }); if (!user) return res.status(400).json(new ApiResponse(false, 'Account is not eligible for password reset.', null, null))
  await user.update({ password: await bcrypt.hash(newPassword, 12) }); await challenge.update({ verified_at: new Date() }); return res.json(new ApiResponse(true, 'Password reset complete. You can sign in now.', null, null))
})

router.post('/register', async (req, res) => {
  try {
    const validationError = validateRoleRegistration(req.body)
    if (validationError) return res.status(400).json(new ApiResponse(false, validationError, null, null))
    const role = req.body.role; if (role === 'student') return res.status(400).json(new ApiResponse(false, 'Students must verify their official email before registration is completed.', null, null))
    const email = normalizeEmail(req.body.email); const existing = await User.findOne({ where: { email } }); if (existing) return res.status(409).json(new ApiResponse(false, 'Email is already registered or has a pending request.', null, null))
    const employee = await User.findOne({ where: { employee_id: req.body.employee_id.trim() } }); if (employee) return res.status(409).json(new ApiResponse(false, 'Employee ID is already registered.', null, null))
    const now = new Date(); const applicant = await User.create({ name: req.body.name.trim(), email, password: await bcrypt.hash(req.body.password, 12), department: req.body.department, role, employee_id: req.body.employee_id.trim(), designation: req.body.designation.trim(), active_status: false, email_verified: true, registration_status: 'pending_approval', registration_requested_at: now }); await notifyApprovers(applicant)
    return res.status(201).json(new ApiResponse(true, `${role.toUpperCase()} registration request submitted for approval.`, { status: 'pending_approval' }, null))
  } catch (error) { if (error.name === 'SequelizeUniqueConstraintError') return res.status(409).json(new ApiResponse(false, 'Account details are already registered.', null, null)); console.error(error); return res.status(500).json(new ApiResponse(false, 'Registration request failed.', null, null)) }
})

router.post('/login', loginLimiter, async (req, res) => {
  const email = normalizeEmail(req.body.email); const password = req.body.password
  if (!email) return res.status(400).json(new ApiResponse(false, 'Email Not Found', null, null)); if (typeof password !== 'string' || !password) return res.status(400).json(new ApiResponse(false, 'Password Not Found', null, null))
  const user = await User.findOne({ where: { email } }); const matches = user && await bcrypt.compare(password, user.password); if (!user || !matches) return res.status(401).json(new ApiResponse(false, 'Email or Password Invalid', null, null))
  if (user.registration_status === 'rejected') return res.status(403).json(new ApiResponse(false, 'This registration request was rejected.', null, null)); if (user.registration_status === 'pending_approval') return res.status(403).json(new ApiResponse(false, 'This account is awaiting approval.', null, null)); if (user.role === 'student' && user.email_verified === false) return res.status(403).json(new ApiResponse(false, 'Please verify your official student email before signing in.', null, null)); if (!user.active_status) return res.status(403).json(new ApiResponse(false, 'This account is inactive.', null, null))
  const token = generateToken(user.id, user.role, user.department); return res.json(new ApiResponse(true, 'Login Success', { id: user.id, name: user.name, role: user.role, department: user.department, designation: user.designation, token }, null))
})

router.get('/constants', (req, res) => res.json(new ApiResponse(true, 'Constants Data', { ...constants, roles: ['student', 'faculty', 'hod'] }, null)))
module.exports = router
