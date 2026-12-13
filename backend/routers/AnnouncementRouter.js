const router = require('express').Router()
const { Op } = require('sequelize')
const ApiResponse = require('../utils/ApiResponse')
const { Announcement, User, Notification } = require('../models')
const constants = require('../utils/SystemConstants')

const publisherInclude = { model: User, as: 'publisher', attributes: ['id', 'name', 'role', 'department', 'active_status'] }
function designation(role) { return role === 'hod' ? 'Head of Department' : role === 'admin' ? 'Administrator' : role === 'faculty' ? 'Faculty' : 'Student' }
function present(item) { const data = item.toJSON ? item.toJSON() : item; if (data.publisher) data.publisher.designation = designation(data.publisher.role); data.publicationTimeIST = new Date(data.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }); return data }
async function notifyAnnouncement(announcement) {
  const where = announcement.audience === 'institute' ? { active_status: true } : { active_status: true, department: announcement.department }
  const users = await User.findAll({ where, attributes: ['id'] })
  for (const user of users) await Notification.findOrCreate({ where: { user_id: user.id, announcement_id: announcement.id, type: 'announcement_published' }, defaults: { message: `New announcement: ${announcement.title}`, is_read: false } })
}
function canManagePin(req, announcement) { return req.loginuser.role === 'admin' || (req.loginuser.role === 'hod' && announcement.department === req.loginuser.department) || announcement.postby === req.loginuser.userid }

router.get('/', async (req, res) => {
  try {
    const where = { isactive: true, [Op.or]: [{ audience: 'institute' }, { audience: 'department', department: req.loginuser.department }] }
    if (req.query.search) where[Op.and] = [{ [Op.or]: [{ title: { [Op.like]: `%${req.query.search}%` } }, { message: { [Op.like]: `%${req.query.search}%` } }] }]
    if (req.query.audience && ['department', 'institute'].includes(req.query.audience)) where.audience = req.query.audience
    const announcements = await Announcement.findAll({ where, include: [publisherInclude], order: [['pinned', 'DESC'], ['createdAt', 'DESC'], ['id', 'DESC']] })
    return res.json(new ApiResponse(true, 'Announcements', announcements.map(present), null))
  } catch (err) { console.error(err); return res.status(500).json(new ApiResponse(false, 'Announcements unavailable', null, null)) }
})

router.post('/', async (req, res) => {
  if (!['faculty', 'hod', 'admin'].includes(req.loginuser.role)) return res.status(403).json(new ApiResponse(false, 'You cannot publish announcements', null, null))
  const { title, message } = req.body
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 150 || typeof message !== 'string' || !message.trim() || message.trim().length > 5000) return res.status(400).json(new ApiResponse(false, 'Title and message are required', null, null))
  const audience = req.body.audience || 'department'
  if (!['department', 'institute'].includes(audience)) return res.status(400).json(new ApiResponse(false, 'Invalid announcement audience', null, null))
  if (audience === 'institute' && req.loginuser.role !== 'admin') return res.status(403).json(new ApiResponse(false, 'Only administrators may publish institute announcements', null, null))
  const department = audience === 'institute' ? null : (req.loginuser.role === 'admin' ? req.body.department : req.loginuser.department)
  if (audience === 'department' && !constants.departments.includes(department)) return res.status(400).json(new ApiResponse(false, 'A valid department is required', null, null))
  const announcement = await Announcement.create({ postby: req.loginuser.userid, title: title.trim(), message: message.trim(), audience, department, isactive: true, pinned: false })
  await notifyAnnouncement(announcement)
  return res.status(201).json(new ApiResponse(true, 'Announcement published', present(announcement), null))
})

router.patch('/:id/pin', async (req, res) => {
  const announcement = await Announcement.findByPk(req.params.id)
  if (!announcement || !announcement.isactive) return res.status(404).json(new ApiResponse(false, 'Announcement not found', null, null))
  if (!canManagePin(req, announcement)) return res.status(403).json(new ApiResponse(false, 'You cannot manage this announcement pin', null, null))
  const pinned = req.body.pinned !== false
  await announcement.update({ pinned, pinned_by: pinned ? req.loginuser.userid : null, pinned_at: pinned ? new Date() : null })
  return res.json(new ApiResponse(true, pinned ? 'Announcement pinned' : 'Announcement unpinned', present(announcement), null))
})

router.patch('/:id', async (req, res) => {
  const announcement = await Announcement.findByPk(req.params.id)
  if (!announcement || !announcement.isactive) return res.status(404).json(new ApiResponse(false, 'Announcement not found', null, null))
  if (req.loginuser.role !== 'admin' && announcement.postby !== req.loginuser.userid) return res.status(403).json(new ApiResponse(false, 'You cannot edit this announcement', null, null))
  const updates = {}
  if (typeof req.body.title === 'string' && req.body.title.trim() && req.body.title.trim().length <= 150) updates.title = req.body.title.trim()
  if (typeof req.body.message === 'string' && req.body.message.trim() && req.body.message.trim().length <= 5000) updates.message = req.body.message.trim()
  await announcement.update(updates); return res.json(new ApiResponse(true, 'Announcement updated', present(announcement), null))
})

router.delete('/:id', async (req, res) => {
  const announcement = await Announcement.findByPk(req.params.id)
  if (!announcement || !announcement.isactive) return res.status(404).json(new ApiResponse(false, 'Announcement not found', null, null))
  if (req.loginuser.role !== 'admin' && announcement.postby !== req.loginuser.userid) return res.status(403).json(new ApiResponse(false, 'You cannot remove this announcement', null, null))
  await announcement.update({ isactive: false }); return res.json(new ApiResponse(true, 'Announcement removed', null, null))
})
module.exports = router
