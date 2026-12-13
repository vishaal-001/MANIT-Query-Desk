const constants = require('./SystemConstants')

function isNonEmptyString(value, maxLength = 255) {
    return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength
}

function isValidEmail(value) {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function normalizeEmail(value) { return typeof value === 'string' ? value.trim().toLowerCase() : '' }
function isOfficialStudentEmail(value) { return /^[^\s@]+@stu\.manit\.ac\.in$/.test(normalizeEmail(value)) }

function validateRoleRegistration(body = {}) {
    const base = validateRegistration({ ...body, email: normalizeEmail(body.email) })
    if (base) return base
    if (!['student', 'faculty', 'hod'].includes(body.role)) return 'Select a valid public registration role.'
    if (body.confirmPassword !== body.password) return 'Passwords do not match.'
    if (body.role === 'student' && !isOfficialStudentEmail(body.email)) return 'Students must use an official @stu.manit.ac.in email address.'
    if (body.role === 'faculty' || body.role === 'hod') {
        if (!isNonEmptyString(body.employee_id, 80)) return 'Employee ID is required.'
        if (!isNonEmptyString(body.designation, 120)) return 'Designation is required.'
    }
    if (body.role === 'student' && !isNonEmptyString(body.scholar_number, 80)) return 'Scholar number is required.'
    return null
}

function validateRegistration(body = {}) {
    const { name, email, password, department } = body
    if (!isNonEmptyString(name, 100)) return 'Name is required.'
    if (!isValidEmail(email)) return 'A valid email is required.'
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
        return 'Password must be between 8 and 128 characters.'
    }
    if (!constants.departments.includes(department)) return 'A valid department is required.'
    return null
}

function validateQuery(body = {}) {
    if (!isNonEmptyString(body.subject, 150)) return 'Subject is required.'
    if (!isNonEmptyString(body.query_text, 5000)) return 'Query text is required.'
    if (!constants.queryCategories.includes(body.category)) return 'A valid category is required.'
    return null
}

function validateResponse(body = {}) {
    if (!isNonEmptyString(body.response_text, 5000)) return 'Response is required.'
    return null
}

module.exports = { validateRegistration, validateRoleRegistration, validateQuery, validateResponse, isNonEmptyString, normalizeEmail, isOfficialStudentEmail }
