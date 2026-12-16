'use strict';

// ============================================================
// Middleware: Авторизация и разграничение доступа
//
// requireAuth — проверяет, что пользователь вошёл (есть в сессии).
// requireRole(role) — проверяет, что у пользователя нужная роль.
//
// В текущей демо-версии состояние пользователя хранится в
// sessionStorage на клиенте и передаётся в query ?user_id=.
// Для production следует использовать JWT или серверные сессии.
// ============================================================

const { ApiError } = require('./errors');

function requireAuth(req, res, next) {
  // Поддержка обоих способов передачи идентификатора:
  //   header  Authorization: Bearer <user_id>
  //   query   ?user_id=<user_id>
  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : null;
  const userId = bearer || req.query.user_id || null;

  if (!userId) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Требуется авторизация');
  }
  req.userId = userId;
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    requireAuth(req, res, () => {
      // В демо все вошедшие — мастера (роль 'master' / 'admin')
      // Для реального проекта — проверка по таблице users.role
      req.userRole = 'master';
      if (role && req.userRole !== role) {
        throw new ApiError(403, 'FORBIDDEN', 'Недостаточно прав');
      }
      next();
    });
  };
}

module.exports = { requireAuth, requireRole };

