const router = require('express').Router()
const fs = require('fs/promises')
const path = require('path')
const { v4: uuidv4 } = require('uuid')
const { Op } = require('sequelize')
const ApiResponse = require('../utils/ApiResponse')
const { Document, User, Notification } = require('../models')
const constants = require('../utils/SystemConstants')

const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024
const allowedTypes = new Map([
  ['.pdf', ['application/pdf']], ['.txt', ['text/plain']], ['.doc', ['application/msword']],
  ['.docx', ['application/vnd.openxmlformats-officedocument.wordprocessingml.document']],
  ['.xls', ['application/vnd.ms-excel']], ['.xlsx', ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']],
  ['.ppt', ['application/vnd.ms-powerpoint']], ['.pptx', ['application/vnd.openxmlformats-officedocument.presentationml.presentation']],
])
const safeFields = ['id', 'uploadedby', 'title', 'description', 'category', 'department', 'filepath', 'subject', 'isapproved', 'createdAt', 'updatedAt']

function documentWhere(req) {
  const where = { isapproved: true }
  if (req.loginuser.role !== 'admin') where.department = req.loginuser.department
  if (req.loginuser.role === 'faculty') where.uploadedby = req.loginuser.userid
  return where
}

router.get('/', async (req, res) => {
  try {
    const where = documentWhere(req)
    if (req.query.category) where.category = req.query.category
    if (req.query.search) where[Op.or] = [{ title: { [Op.like]: `%${req.query.search}%` } }, { description: { [Op.like]: `%${req.query.search}%` } }, { subject: { [Op.like]: `%${req.query.search}%` } }]
    const documents = await Document.findAll({ where, attributes: safeFields, include: [{ model: User, attributes: ['id', 'name', 'role', 'department'] }], order: [['createdAt', 'DESC']] })
    return res.json(new ApiResponse(true, 'Documents', documents, null))
  } catch (err) { console.error(err); return res.status(500).json(new ApiResponse(false, 'Documents unavailable', null, null)) }
})

router.post('/', async (req, res) => {
  if (req.loginuser.role !== 'faculty') return res.status(403).json(new ApiResponse(false, 'Only faculty may upload documents', null, null))
  let filePath
  try {
    const file = req.files?.file
    if (!file || Array.isArray(file)) return res.status(400).json(new ApiResponse(false, 'A single document file is required', null, null))
    if (file.size > MAX_DOCUMENT_BYTES) return res.status(413).json(new ApiResponse(false, 'Document exceeds the 5 MiB size limit', null, null))
    if (typeof req.body.title !== 'string' || !req.body.title.trim() || req.body.title.trim().length > 150) return res.status(400).json(new ApiResponse(false, 'A document title is required', null, null))
    if (typeof req.body.description !== 'string' || req.body.description.trim().length > 1000) return res.status(400).json(new ApiResponse(false, 'A valid description is required', null, null))
    if (!constants.queryCategories.includes(req.body.category)) return res.status(400).json(new ApiResponse(false, 'A valid document category is required', null, null))
    const extension = path.extname(path.basename(file.name)).toLowerCase()
    if (!allowedTypes.get(extension)?.includes(file.mimetype)) return res.status(415).json(new ApiResponse(false, 'Unsupported document type', null, null))
    const directory = path.resolve(__dirname, '..', 'docs')
    const filename = `${uuidv4()}${extension}`
    filePath = path.join(directory, filename)
    await fs.mkdir(directory, { recursive: true })
    await file.mv(filePath)
    const document = await Document.create({ uploadedby: req.loginuser.userid, title: req.body.title.trim(), description: req.body.description.trim(), category: req.body.category, department: req.loginuser.department, subject: req.body.subject?.trim() || req.body.category, filepath: filename, isapproved: true })
    const students = await User.findAll({ where: { department: req.loginuser.department, role: 'student', active_status: true }, attributes: ['id'] })
    for (const student of students) await Notification.findOrCreate({ where: { user_id: student.id, document_id: document.id, type: 'document_uploaded' }, defaults: { message: `New document: ${document.title}`, is_read: false } })
    return res.status(201).json(new ApiResponse(true, 'Document uploaded', document, null))
  } catch (err) { if (filePath) await fs.unlink(filePath).catch(() => {}); console.error(err); return res.status(500).json(new ApiResponse(false, 'Document upload failed', null, null)) }
})

router.get('/:id/download', async (req, res) => {
  const document = await Document.findOne({ where: { ...documentWhere(req), id: req.params.id } })
  if (!document) return res.status(404).json(new ApiResponse(false, 'Document not found', null, null))
  const directory = path.resolve(__dirname, '..', 'docs')
  const filePath = path.resolve(directory, document.filepath)
  if (path.dirname(filePath) !== directory) return res.status(400).json(new ApiResponse(false, 'Invalid document path', null, null))
  try { await fs.access(filePath); return res.download(filePath, `${document.title}${path.extname(filePath)}`) }
  catch { return res.status(404).json(new ApiResponse(false, 'Document file not found', null, null)) }
})

router.patch('/:id', async (req, res) => {
  if (req.loginuser.role !== 'faculty') return res.status(403).json(new ApiResponse(false, 'Only faculty may edit documents', null, null))
  const document = await Document.findOne({ where: { id: req.params.id, uploadedby: req.loginuser.userid, department: req.loginuser.department } })
  if (!document) return res.status(404).json(new ApiResponse(false, 'Document not found', null, null))
  const updates = {}
  if (typeof req.body.title === 'string' && req.body.title.trim() && req.body.title.trim().length <= 150) updates.title = req.body.title.trim()
  if (typeof req.body.description === 'string' && req.body.description.trim().length <= 1000) updates.description = req.body.description.trim()
  if (constants.queryCategories.includes(req.body.category)) updates.category = req.body.category
  await document.update(updates); return res.json(new ApiResponse(true, 'Document updated', document, null))
})

router.delete('/:id', async (req, res) => {
  if (req.loginuser.role !== 'faculty') return res.status(403).json(new ApiResponse(false, 'Only faculty may delete documents', null, null))
  const document = await Document.findOne({ where: { id: req.params.id, uploadedby: req.loginuser.userid, department: req.loginuser.department } })
  if (!document) return res.status(404).json(new ApiResponse(false, 'Document not found', null, null))
  await document.destroy()
  await fs.unlink(path.resolve(__dirname, '..', 'docs', document.filepath)).catch(() => {})
  return res.json(new ApiResponse(true, 'Document deleted', null, null))
})

module.exports = router
