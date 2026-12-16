# Матрица трассируемости требований (RTM) — MyClient

## Реестр требований и их реализации

| ID | Требование | Приоритет | Статус | Реализация (модули/файлы) |
|---|---|---|---|---|
| FR-01 | Регистрация мастера | Must | Реализовано | `src/services/authService.js`, `src/controllers/authController.js`, `POST /api/register` |
| FR-02 | Вход мастера по email и паролю | Must | Реализовано | `src/services/authService.js`, `src/controllers/authController.js`, `POST /api/login` |
| FR-03 | Получение состояния бизнеса и записей | Must | Реализовано | `GET /api/state` |
| FR-04 | CRUD услуг | Must | Реализовано | `src/services/serviceService.js`, `src/controllers/serviceController.js`, `GET/POST/DELETE /api/service*` |
| FR-05 | CRUD мастеров с фото | Must | Реализовано | `src/services/masterService.js`, `src/controllers/masterController.js`, `GET/POST/DELETE /api/master*` |
| FR-06 | CRUD товаров с фото | Must | Реализовано | `src/services/productService.js`, `src/controllers/productController.js`, `GET/POST/DELETE /api/product*` |
| FR-07 | Создание слотов времени | Must | Реализовано | `src/services/slotService.js`, `src/controllers/slotController.js`, `POST /api/slot`, `POST /api/slots/clear` |
| FR-08 | Онлайн-запись клиента (5 шагов) | Must | Реализовано | `src/services/appointmentService.js`, `POST /api/book`, UI `#/book` |
| FR-09 | Смена статуса записи | Must | Реализовано | `src/services/appointmentService.js`, `POST /api/status` |
| FR-10 | Напоминания через Gmail | Should | Реализовано | UI: `sendReminder()` открывает Gmail compose |
| FR-11 | Тёмная и светлая тема | Should | Реализовано | `public/styles.css`, `public/app.js` (`toggleTheme()`) |
| FR-12 | Чат поддержки | Could | Реализовано | `public/app.js` (`toggleChat`, `chatAnswer`) |
| FR-13 | M:N связь записей и услуг | Must | Реализовано | `appointment_services`, `src/services/appointmentService.js` (`getServicesOf`) |
| FR-14 | M:N связь записей и товаров с количеством | Must | Реализовано | `appointment_products`, `src/services/appointmentService.js` (`getProductsOf`) |
| FR-15 | Публичная страница записи | Must | Реализовано | `public/app.js` (`renderBook()`), `#/book` |
| FR-16 | Аналитика и статистика | Should | Реализовано | `adminHome()` в `public/app.js`, `db/crud-queries.sql` (раздел «Аналитические запросы») |
| FR-17 | Адаптивность для телефонов | Must | Реализовано | `public/styles.css` (`@media`) |
| NFR-01 | СУБД — SQLite | Must | Реализовано | `db.js` (`node:sqlite`) |
| NFR-02 | Доступ через ORM | Must | Реализовано | `orm.js` (Repository pattern), `src/services/*` |
| NFR-03 | Нормализация 3НФ | Must | Реализовано | `db/schema.sql`, `db/data-dictionary.md` |
| NFR-04 | FK, CHECK, UNIQUE, NOT NULL | Must | Реализовано | `db/schema.sql` (17 FK, 8 CHECK, 1 UNIQUE) |
| NFR-05 | Индексы на внешние ключи | Must | Реализовано | `db/schema.sql` (14 индексов) |
| NFR-06 | Слоистая архитектура | Must | Реализовано | `src/{config,services,controllers,middleware,tests}` |
| NFR-07 | Единый формат ошибок | Must | Реализовано | `src/middleware/errors.js` (`ApiError`, `errorHandler`) |
| NFR-08 | Валидация входных данных | Must | Реализовано | `src/middleware/validate.js` |
| NFR-09 | Авторизация на сервере (401/403) | Must | Реализовано | `src/middleware/auth.js` (`requireAuth`, `requireRole`) |
| NFR-10 | .env и .env.example | Must | Реализовано | `.env.example`, `src/config/index.js` |
| NFR-11 | Тестовые данные 10-20 на сущность | Must | Реализовано | `db/migrations/0002_seed.sql`, `db/migrations/0004_seed_extended.sql` |
| NFR-12 | Postman-коллекция | Must | Реализовано | `docs/postman-collection.json` |
| NFR-13 | ER-диаграмма | Must | Реализовано | `db/er-diagram.dbml`, `Untitled.png` |
| NFR-14 | Словарь данных | Must | Реализовано | `db/data-dictionary.md` |
| NFR-15 | README с инструкцией запуска | Must | Реализовано | `README.md` |

## Журнал изменений

| Версия | Дата | Изменение |
|---|---|---|
| 1.0 | 2026-12-10 | Утверждены SRS, ER, спецификация API |
| 1.1 | 2026-12-14 | Добавлены M:N-связи (`appointment_services`, `appointment_products`) — запрос на изменение #1 |
| 1.2 | 2026-12-15 | Реализована слоистая архитектура `src/`, middleware ошибок и валидации — запрос на изменение #2 |

