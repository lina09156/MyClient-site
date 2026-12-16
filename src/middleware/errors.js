'use strict';

// ============================================================
// Middleware: Единый формат ошибок
//
// Все ошибки, выброшенные в контроллерах/сервисах, попадают сюда.
// Возвращаем единый JSON-формат:
//   { error: { code, message, details? } }
//
// Коды состояния: 400 (валидация), 401 (нет авторизации),
// 403 (нет прав), 404 (не найдено), 409 (конфликт), 500 (внутренняя).
// ============================================================

class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function notFound(req, res) {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Эндпоинт не найден: ${req.method} ${req.path}`
    }
  });
}

// Обработчик ошибок — последний middleware в цепочке
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ApiError) {
    const body = {
      error: {
        code: err.code,
        message: err.message
      }
    };
    if (err.details) body.error.details = err.details;
    return res.status(err.status).json(body);
  }

  // Неожиданные ошибки — не выдаём стек наружу в production
  console.error('[error]', err);
  return res.status(500).json({
    error: {
      code: 'INTERNAL',
      message: 'Внутренняя ошибка сервера'
    }
  });
}

module.exports = { ApiError, errorHandler, notFound };

