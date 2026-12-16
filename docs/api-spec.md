# Спецификация REST API — MyClient

Базовый URL: `http://localhost:8080/api`

Формат запросов и ответов — JSON.

## Единый формат ошибок

Все ошибки возвращаются в формате:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Понятное сообщение",
    "details": [ ... ]
  }
}
```

| HTTP | code | Когда |
|---|---|---|
| 400 | VALIDATION_ERROR | Некорректные данные |
| 401 | UNAUTHORIZED | Требуется авторизация |
| 401 | INVALID_CREDENTIALS | Неверный email/пароль |
| 403 | FORBIDDEN | Недостаточно прав |
| 404 | NOT_FOUND | Ресурс не найден |
| 409 | EMAIL_TAKEN | Email уже зарегистрирован |
| 409 | SLOT_BOOKED | Слот уже занят |
| 500 | INTERNAL | Внутренняя ошибка |

## Авторизация

Идентификатор пользователя передаётся одним из способов:
- Header: `Authorization: Bearer <user_id>`
- Query: `?user_id=<user_id>`

### POST /api/register
Регистрация нового мастера.

**Запрос:**
```json
{ "name": "Иван", "email": "ivan@example.com", "password": "1234" }
```

**201 Created:**
```json
{ "id": "uuid", "name": "Иван", "email": "ivan@example.com" }
```

**400** — `VALIDATION_ERROR` (пустые поля)
**409** — `EMAIL_TAKEN`

### POST /api/login
Вход мастера.

**Запрос:** `{ "email": "...", "password": "..." }`

**200 OK:** `{ "id": "...", "name": "...", "email": "..." }`

**401** — `INVALID_CREDENTIALS`

## Состояние

### GET /api/state?user_id=...
Возвращает всё состояние бизнеса для указанного мастера.

**200 OK:**
```json
{
  "business": { "name": "...", "address": "...", "cover": "..." },
  "services": [...],
  "masters": [...],
  "products": [...],
  "slots": [...],
  "appointments": [...]
}
```

## Бизнес

### GET /api/business (через POST /api/business — обновление)
**POST /api/business:** `{ "name": "...", "address": "...", "cover": "..." }`
**200:** `{ "ok": true }`

## Услуги

| Метод | URL | Описание | Коды |
|---|---|---|---|
| GET | /api/services | список услуг мастера | 200, 401 |
| POST | /api/services | создать услугу | 201, 400, 401 |
| DELETE | /api/services/:id | удалить услугу | 200, 401, 404 |

## Мастера

| Метод | URL | Коды |
|---|---|---|
| GET | /api/masters | 200, 401 |
| POST | /api/masters | 201, 400, 401 |
| DELETE | /api/masters/:id | 200, 401, 404 |

## Товары

| Метод | URL | Коды |
|---|---|---|
| GET | /api/products | 200, 401 |
| POST | /api/products | 201, 400, 401 |
| DELETE | /api/products/:id | 200, 401, 404 |

## Слоты

| Метод | URL | Коды |
|---|---|---|
| GET | /api/slots | 200, 401 |
| POST | /api/slots | 201, 400, 401 |
| DELETE | /api/slots/:id | 200, 401, 404 |
| POST | /api/slots/clear | 200, 401 |

## Записи

| Метод | URL | Коды |
|---|---|---|
| GET | /api/appointments | 200, 401 |
| GET | /api/appointments/:id | 200, 401, 404 |
| GET | /api/appointments/:id/services | 200, 401, 404 |
| GET | /api/appointments/:id/products | 200, 401, 404 |
| POST | /api/appointments | 201, 400, 401, 404, 409 |
| PATCH | /api/appointments/:id/status | 200, 400, 401, 404 |

## Клиенты

| Метод | URL | Коды |
|---|---|---|
| GET | /api/clients | 200, 401 |
| GET | /api/clients/:id | 200, 401, 404 |

## Сброс данных (демо)

### POST /api/reset
**200:** `{ "ok": true }`

