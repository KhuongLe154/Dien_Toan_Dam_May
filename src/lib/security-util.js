const validator = require('validator');
const sanitizeHtml = require('sanitize-html');

function sanitizeString(input) {
  if (typeof input !== 'string') return '';
  return validator.escape(input.trim());
}

function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return {};
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

function validateEmail(email) {
  return validator.isEmail(email);
}

function validateUsername(username) {
  return username && username.length >= 3 && username.length <= 50 && /^[a-zA-Z0-9_]+$/.test(username);
}

function validatePassword(password) {
  return password && password.length >= 8;
}

function sanitizeHtmlContent(html) {
  return sanitizeHtml(html, {
    allowedTags: ['b', 'i', 'em', 'strong', 'p', 'br'],
    allowedAttributes: {}
  });
}

function preventNoSQLInjection(obj) {
  const dangerous = ['$', 'where', 'function', 'gt', 'lt', 'gte', 'lte', 'ne', 'in', 'nin', 'or', 'and', 'not', 'nor', 'exists', 'type', 'regex', 'text'];
  
  function check(obj) {
    if (obj && typeof obj === 'object') {
      for (const key in obj) {
        if (dangerous.includes(key)) {
          throw new Error('Potential NoSQL injection detected');
        }
        check(obj[key]);
      }
    }
  }
  check(obj);
  return obj;
}

function generateSecureToken() {
  return crypto.randomBytes(32).toString('hex');
}

function validateFileMetadata(metadata) {
  const allowedMimeTypes = [
    'image/jpeg', 'image/png', 'image/gif',
    'application/pdf',
    'text/plain', 'text/csv',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ];
  
  return allowedMimeTypes.includes(metadata.mimeType);
}

module.exports = {
  sanitizeString,
  sanitizeObject,
  validateEmail,
  validateUsername,
  validatePassword,
  sanitizeHtmlContent,
  preventNoSQLInjection,
  generateSecureToken,
  validateFileMetadata
};