const constants = require('./SystemConstants');

function isNonEmptyString(value, maxLength = 255) {
    return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

function isValidEmail(value) {
    return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function validateRegistration(body = {}) {
    const { name, email, password, department } = body;
    if (!isNonEmptyString(name, 100)) return 'Name is required.';
    if (!isValidEmail(email)) return 'A valid email is required.';
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
        return 'Password must be between 8 and 128 characters.';
    }
    if (!constants.departments.includes(department)) return 'A valid department is required.';
    return null;
}

function validateQuery(body = {}) {
    if (!isNonEmptyString(body.subject, 150)) return 'Subject is required.';
    if (!isNonEmptyString(body.query_text, 5000)) return 'Query text is required.';
    return null;
}

module.exports = { validateRegistration, validateQuery, isNonEmptyString };
