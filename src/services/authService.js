'use strict';

// ============================================================
// Сервис аутентификации — бизнес-логика входа и регистрации.
// Контроллеры вызывают эти функции; прямого доступа к ORM
// из server.js нет — только через сервисы.
// ============================================================

const { models } = require('../../orm');
const { uid } = require('../../orm');
const { ApiError } = require('../middleware/errors');

function register({ name, email, password }) {
  if (!name || !email || !password) {
    throw new ApiError(400, 'VALIDATION_ERROR',
      'Заполните имя, email и пароль');
  }
  const existing = models.User.findByEmail(email);
  if (existing) {
    throw new ApiError(409, 'EMAIL_TAKEN',
      'Пользователь с таким email уже существует');
  }
  return models.User.create({ name, email, password });
}

function login({ email, password }) {
  if (!email || !password) {
    throw new ApiError(400, 'VALIDATION_ERROR',
      'Введите email и пароль');
  }
  const user = models.User.findByEmail(email);
  if (!user || user.password !== password) {
    throw new ApiError(401, 'INVALID_CREDENTIALS',
      'Неверный email или пароль');
  }
  return { id: user.id, name: user.name, email: user.email };
}

module.exports = { register, login };

