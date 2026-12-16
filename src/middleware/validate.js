'use strict';

// ============================================================
// Middleware: Валидация входных данных
//
// validate(schema) возвращает middleware, который проверяет
// req.body по схеме. При ошибке выбрасывает ApiError(400, ...).
//
// Схема — объект: { field: { type, required, min, max, enum } }
// ============================================================

const { ApiError } = require('./errors');

function isType(value, type) {
  if (type === 'string')  return typeof value === 'string';
  if (type === 'number')  return typeof value === 'number' && !isNaN(value);
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'array')   return Array.isArray(value);
  if (type === 'email')   return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  return true;
}

function validate(schema) {
  return (req, res, next) => {
    const errors = [];
    const body = req.body || {};

    for (const [field, rules] of Object.entries(schema)) {
      const value = body[field];

      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push({ field, message: `Поле "${field}" обязательно` });
        continue;
      }
      if (value === undefined || value === null || value === '') continue;

      if (rules.type && !isType(value, rules.type)) {
        errors.push({ field, message: `Поле "${field}" должно быть ${rules.type}` });
        continue;
      }
      if (rules.min !== undefined && value < rules.min) {
        errors.push({ field, message: `Поле "${field}" должно быть ≥ ${rules.min}` });
      }
      if (rules.max !== undefined && value > rules.max) {
        errors.push({ field, message: `Поле "${field}" должно быть ≤ ${rules.max}` });
      }
      if (rules.minLength !== undefined && String(value).length < rules.minLength) {
        errors.push({ field, message: `Поле "${field}" слишком короткое (мин. ${rules.minLength})` });
      }
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push({ field, message: `Поле "${field}" должно быть одним из: ${rules.enum.join(', ')}` });
      }
    }

    if (errors.length) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Ошибка валидации', errors);
    }
    next();
  };
}

module.exports = { validate };

