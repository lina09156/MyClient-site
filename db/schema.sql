-- ============================================================
-- MyClient — схема базы данных (DDL)
-- СУБД: SQLite (драйвер node:sqlite, Node.js 24+)
-- Нормальная форма: 3НФ
--   - все неключевые атрибуты зависят только от первичного ключа;
--   - транзитивных зависимостей нет;
--   - связи «многие-ко-многим» вынесены в промежуточные таблицы
--     (appointment_services, appointment_products).
--
-- Связи:
--   Один-ко-многим (1:N):
--     users       1 — N services
--     users       1 — N masters
--     users       1 — N products
--     users       1 — N slots
--     users       1 — N clients
--     users       1 — N appointments
--     masters     1 — N slots
--     masters     1 — N appointments
--     services    1 — N appointments (через service_id)
--     slots       1 — N appointments
--     clients     1 — N appointments
--     business    1 — 1 users
--
--   Многие-ко-многим (M:N) через промежуточные таблицы:
--     appointments N — N services   (appointment_services)
--     appointments N — N products   (appointment_products)
--
-- Ограничения целостности:
--   - PRIMARY KEY (одиночные и составные)
--   - NOT NULL на обязательных полях
--   - UNIQUE на email пользователей
--   - CHECK на числовых диапазонах и перечислениях статусов
--   - REFERENCES (внешние ключи) с ON DELETE CASCADE / SET NULL
--   - Индексы на все внешние ключи и часто запрашиваемые поля
-- ============================================================

PRAGMA foreign_keys = ON;

-- ===================== USERS =====================
CREATE TABLE users (
  id          TEXT PRIMARY KEY NOT NULL,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  password    TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
CREATE INDEX idx_users_email ON users(email);

-- ===================== BUSINESS =====================
-- Singleton: единственная запись с id = 1
CREATE TABLE business (
  id       INTEGER PRIMARY KEY CHECK (id = 1),
  user_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  name     TEXT NOT NULL DEFAULT '',
  address  TEXT NOT NULL DEFAULT '',
  cover    TEXT NOT NULL DEFAULT ''
);

-- ===================== SERVICES =====================
CREATE TABLE services (
  id          TEXT PRIMARY KEY NOT NULL,
  user_id     TEXT REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  duration    INTEGER NOT NULL DEFAULT 30 CHECK (duration > 0),
  price       REAL    NOT NULL DEFAULT 0  CHECK (price >= 0),
  active      INTEGER NOT NULL DEFAULT 1  CHECK (active IN (0, 1))
);
CREATE INDEX idx_services_owner ON services(user_id);

-- ===================== MASTERS =====================
CREATE TABLE masters (
  id      TEXT PRIMARY KEY NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  name    TEXT NOT NULL,
  role    TEXT NOT NULL DEFAULT '',
  color   TEXT NOT NULL DEFAULT '#fb7185',
  bio     TEXT NOT NULL DEFAULT '',
  photo   TEXT NOT NULL DEFAULT '',
  active  INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE INDEX idx_masters_owner ON masters(user_id);

-- ===================== PRODUCTS =====================
CREATE TABLE products (
  id      TEXT PRIMARY KEY NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  name    TEXT NOT NULL,
  price   REAL    NOT NULL DEFAULT 0 CHECK (price >= 0),
  stock   INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  photo   TEXT NOT NULL DEFAULT '',
  active  INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE INDEX idx_products_owner ON products(user_id);

-- ===================== SLOTS =====================
CREATE TABLE slots (
  id        TEXT PRIMARY KEY NOT NULL,
  user_id   TEXT REFERENCES users(id)    ON DELETE CASCADE,
  master_id TEXT REFERENCES masters(id)  ON DELETE CASCADE,
  date      TEXT NOT NULL,
  time      TEXT NOT NULL,
  booked    INTEGER NOT NULL DEFAULT 0 CHECK (booked IN (0, 1))
);
CREATE INDEX idx_slots_owner  ON slots(user_id);
CREATE INDEX idx_slots_master ON slots(master_id);
CREATE INDEX idx_slots_date   ON slots(date);

-- ===================== CLIENTS =====================
CREATE TABLE clients (
  id         TEXT PRIMARY KEY NOT NULL,
  user_id    TEXT REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  phone_key  TEXT NOT NULL DEFAULT '',
  email_key  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX idx_clients_owner_phone ON clients(user_id, phone_key);
CREATE INDEX idx_clients_owner_email ON clients(user_id, email_key);

-- ===================== APPOINTMENTS =====================
CREATE TABLE appointments (
  id              TEXT PRIMARY KEY NOT NULL,
  user_id         TEXT REFERENCES users(id)     ON DELETE CASCADE,
  slot_id         TEXT REFERENCES slots(id)     ON DELETE SET NULL,
  service_id      TEXT REFERENCES services(id)  ON DELETE SET NULL,
  master_id       TEXT REFERENCES masters(id)   ON DELETE SET NULL,
  date            TEXT NOT NULL,
  time            TEXT NOT NULL,
  client_name     TEXT NOT NULL,
  client_phone    TEXT NOT NULL DEFAULT '',
  client_email    TEXT NOT NULL DEFAULT '',
  status          TEXT NOT NULL DEFAULT 'new'
                  CHECK (status IN ('new', 'confirmed', 'done', 'canceled')),
  -- products_wanted сохранён как JSON-строка для обратной совместимости;
  -- каноническое хранилище товаров записи — таблица appointment_products (M:N).
  products_wanted TEXT,
  created_at      TEXT NOT NULL,
  client_id       TEXT REFERENCES clients(id) ON DELETE SET NULL
);
CREATE INDEX idx_appointments_owner  ON appointments(user_id);
CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_appointments_date   ON appointments(date);

-- ===================== APPOINTMENT_SERVICES (M:N) =====================
-- Промежуточная таблица связи записей и услуг.
-- Одна запись может включать несколько услуг, одна услуга —
-- относиться к разным записям (M:N).
CREATE TABLE appointment_services (
  appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  service_id     TEXT NOT NULL REFERENCES services(id)     ON DELETE CASCADE,
  PRIMARY KEY (appointment_id, service_id)
);
CREATE INDEX idx_appt_services_appt    ON appointment_services(appointment_id);
CREATE INDEX idx_appt_services_service ON appointment_services(service_id);

-- ===================== APPOINTMENT_PRODUCTS (M:N) =====================
-- Промежуточная таблица связи записей и товаров.
-- Одна запись может включать несколько товаров (с количеством),
-- один товар — относиться к разным записям (M:N).
CREATE TABLE appointment_products (
  appointment_id TEXT    NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  product_id     TEXT    NOT NULL REFERENCES products(id)     ON DELETE CASCADE,
  quantity       INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  PRIMARY KEY (appointment_id, product_id)
);
CREATE INDEX idx_appt_products_appt    ON appointment_products(appointment_id);
CREATE INDEX idx_appt_products_product ON appointment_products(product_id);

