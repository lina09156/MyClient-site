# MyClient — CRM для онлайн-записи

Дипломный проект: система онлайн-записи для салонов, барбершопов и частных мастеров.

## Стек

- **Backend**: Node.js 24+, Express 4
- **БД**: SQLite через `node:sqlite` (DatabaseSync, без внешних зависимостей)
- **ORM**: собственный слой `orm.js` (Repository pattern) — модели User, Service, Master, Product, Slot, Client, Appointment + 2 M:N
- **Frontend**: vanilla HTML/CSS/JS (без фреймворков)
- **Тесты**: `node:test` (встроенный)

## Структура проекта (слоистая архитектура)

```
MyClient-site/
├── server.js              # Точка входа — Express-сервер
├── db.js                  # Data Access Layer — SQLite + миграции
├── orm.js                 # ORM-слой — модели (Repository pattern)
├── package.json           # Зависимости
├── .env.example           # Пример переменных окружения
├── .env                   # Реальные значения (в .gitignore)
│
├── src/                   # Слоистая архитектура (задание 6.1)
│   ├── config/            # Конфигурация из .env
│   ├── middleware/        # errors, validate, auth
│   ├── services/          # Бизнес-логика (вызывают ORM)
│   ├── controllers/       # API-контроллеры (вызывают сервисы)
│   └── tests/             # smoke-тесты API
│
├── db/                    # Артефакты БД
│   ├── schema.sql         # полная DDL со всеми FK, CHECK, UNIQUE
│   ├── migrations/        # 0001_init, 0002_seed, 0003_m2m, 0004_seed_extended
│   ├── data-dictionary.md # словарь данных + обоснование 3НФ
│   ├── crud-queries.sql   # параметризованные CRUD для всех сущностей
│   ├── er-diagram.dbml    # ER-диаграмма для dbdiagram.io
│   └── README.md          # описание доступа из приложения
│
├── docs/                  # Документация
│   ├── api-spec.md        # спецификация REST API
│   ├── rtm.md             # матрица трассируемости требований
│   └── postman-collection.json  # коллекция Postman
│
├── public/                # Frontend (vanilla HTML/CSS/JS)
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── logo.svg
│   ├── images/
│   └── video/
│
└── MyClient.sqlite        # Файл БД (в .gitignore)
```

## Установка и запуск

### Требования
- Node.js 24 LTS или новее (для встроенного `node:sqlite`)
- Windows / macOS / Linux

### Шаги
```bash
# 1. Установить зависимости
npm install

# 2. Запустить сервер
node server.js
```

Сервер запустится на `http://localhost:8080`.
При первом запуске автоматически:
- создаётся файл `MyClient.sqlite`
- применяются миграции (создание таблиц, индексов, M:N-связей)
- если есть старый `MyClient.json` — данные импортируются

### Переменные окружения
Скопируйте `.env.example` в `.env` и при необходимости измените:
```
PORT=8080
DB_PATH=./MyClient.sqlite
SESSION_SECRET=myclient-demo-secret-2026
NODE_ENV=development
LOG_LEVEL=info
```

## База данных

- **СУБД**: SQLite
- **Нормальная форма**: 3НФ (обоснование в `db/data-dictionary.md`)
- **Связи**: 1:N (users → services/masters/products/slots/clients/appointments) и M:N (`appointment_services`, `appointment_products`)
- **Ограничения**: 17 FK, 8 CHECK, 1 UNIQUE, NOT NULL на обязательных полях
- **Индексы**: 14 индексов на внешние ключи и часто запрашиваемые поля

DDL — в `db/schema.sql`. Миграции — в `db/migrations/`. CRUD-запросы — в `db/crud-queries.sql`.

## REST API

Спецификация — в `docs/api-spec.md`. Коллекция Postman — в `docs/postman-collection.json`.

### Основные эндпоинты

| Метод | URL | Описание | Коды |
|---|---|---|---|
| POST | /api/register | Регистрация мастера | 201, 400, 409 |
| POST | /api/login | Вход | 200, 401 |
| GET | /api/state?user_id= | Состояние бизнеса | 200 |
| POST | /api/business | Обновить профиль | 200 |
| POST | /api/service | Создать услугу | 201, 400 |
| POST | /api/master | Создать мастера | 201, 400 |
| POST | /api/product | Создать товар | 201, 400 |
| POST | /api/slot | Создать слот | 201, 400 |
| POST | /api/book | Запись клиента (M:N) | 201, 400, 404, 409 |
| POST | /api/status | Сменить статус | 200, 400, 404 |
| POST | /api/reset | Сброс данных (демо) | 200 |

### Единый формат ошибок
```json
{ "error": { "code": "ERROR_CODE", "message": "...", "details": [...] } }
```

Коды: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `EMAIL_TAKEN` / `SLOT_BOOKED` (409), `INTERNAL` (500).

## Frontend — разделы и роли

**Стек**: vanilla HTML/CSS/JS (без фреймворков). Браузер обращается к API через `fetch`.

**Страницы и доступы:**

| Страница | URL | Доступ |
|---|---|---|
| Лендинг | `#/` | Публичный |
| Регистрация (4 шага) | `#/register` | Публичный |
| Вход | `#/login` | Публичный |
| Онлайн-запись клиента (5 шагов) | `#/book` | Публичный |
| Главная админки | `#/admin` | Авторизованный мастер |
| Записи | `#/admin/appointments` | Авторизованный мастер |
| Расписание | `#/admin/schedule` | Авторизованный мастер |
| Слоты времени | `#/admin/slots` | Авторизованный мастер |
| Мастера | `#/admin/masters` | Авторизованный мастер |
| Услуги | `#/admin/services` | Авторизованный мастер |
| Товары | `#/admin/products` | Авторизованный мастер |
| Клиенты | `#/admin/clients` | Авторизованный мастер |
| Настройки | `#/admin/settings` | Авторизованный мастер |

**Роль**: `master` — мастер/администратор своего бизнеса. Каждый мастер видит только свои данные (фильтрация по `user_id`).

**Авторизация**: после входа пользователь сохраняется в `sessionStorage`. При попытке открыть `#/admin/*` без входа — редирект на `#/login`. API дополнительно проверяет `user_id` через middleware (`src/middleware/auth.js` — 401 при отсутствии).

## Тесты

```bash
node --test src/tests/
```

Проверяются: регистрация (201/400), вход (200/401), `/api/state`, 404 на неизвестный эндпоинт.

## Наполнение БД тестовыми данными

```bash
sqlite3 MyClient.sqlite < db/migrations/0002_seed.sql
sqlite3 MyClient.sqlite < db/migrations/0004_seed_extended.sql
```

После этого в БД будет:
- users: 2 + 5 = 7 записей
- services: 5 + 12 = 17
- masters: 3 + 10 = 13
- products: 3 + 12 = 15
- slots: 5 + 15 = 20
- clients: 3 + 12 = 15
- appointments: 3 + 12 = 15
- appointment_services: 3 + 12 = 15 (M:N)
- appointment_products: 2 + 7 = 9 (M:N)

## Скриншоты

В корне репозитория:
- `Untitled.png` — ER-диаграмма из dbdiagram.io
- `scrin db.docx` — скриншоты таблиц и выполнения запросов в DBeaver

## Контакты

- Email: alin4in@gmail.com
- Чат поддержки: в админке (правый нижний угол)

© 2026 MyClient · Дипломный проект

