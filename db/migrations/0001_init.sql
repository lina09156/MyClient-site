-- ============================================================
-- Миграция 0001: инициализация схемы базы данных
-- Создаёт все таблицы с ограничениями целостности.
-- Идемпотентна: CREATE TABLE IF NOT EXISTS.
-- Запуск: sqlite3 MyClient.sqlite < 0001_init.sql
-- ============================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY NOT NULL,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  password    TEXT NOT NULL,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS business (
  id       INTEGER PRIMARY KEY CHECK (id = 1),
  user_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  name     TEXT NOT NULL DEFAULT '',
  address  TEXT NOT NULL DEFAULT '',
  cover    TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS services (
  id          TEXT PRIMARY KEY NOT NULL,
  user_id     TEXT REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  duration    INTEGER NOT NULL DEFAULT 30 CHECK (duration > 0),
  price       REAL    NOT NULL DEFAULT 0  CHECK (price >= 0),
  active      INTEGER NOT NULL DEFAULT 1  CHECK (active IN (0, 1))
);
CREATE INDEX IF NOT EXISTS idx_services_owner ON services(user_id);

CREATE TABLE IF NOT EXISTS masters (
  id      TEXT PRIMARY KEY NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  name    TEXT NOT NULL,
  role    TEXT NOT NULL DEFAULT '',
  color   TEXT NOT NULL DEFAULT '#fb7185',
  bio     TEXT NOT NULL DEFAULT '',
  photo   TEXT NOT NULL DEFAULT '',
  active  INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE INDEX IF NOT EXISTS idx_masters_owner ON masters(user_id);

CREATE TABLE IF NOT EXISTS products (
  id      TEXT PRIMARY KEY NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  name    TEXT NOT NULL,
  price   REAL    NOT NULL DEFAULT 0 CHECK (price >= 0),
  stock   INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  photo   TEXT NOT NULL DEFAULT '',
  active  INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE INDEX IF NOT EXISTS idx_products_owner ON products(user_id);

CREATE TABLE IF NOT EXISTS slots (
  id        TEXT PRIMARY KEY NOT NULL,
  user_id   TEXT REFERENCES users(id)    ON DELETE CASCADE,
  master_id TEXT REFERENCES masters(id)  ON DELETE CASCADE,
  date      TEXT NOT NULL,
  time      TEXT NOT NULL,
  booked    INTEGER NOT NULL DEFAULT 0 CHECK (booked IN (0, 1))
);
CREATE INDEX IF NOT EXISTS idx_slots_owner  ON slots(user_id);
CREATE INDEX IF NOT EXISTS idx_slots_master ON slots(master_id);
CREATE INDEX IF NOT EXISTS idx_slots_date   ON slots(date);

CREATE TABLE IF NOT EXISTS clients (
  id         TEXT PRIMARY KEY NOT NULL,
  user_id    TEXT REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  phone_key  TEXT NOT NULL DEFAULT '',
  email_key  TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_clients_owner_phone ON clients(user_id, phone_key);
CREATE INDEX IF NOT EXISTS idx_clients_owner_email ON clients(user_id, email_key);

CREATE TABLE IF NOT EXISTS appointments (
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
  products_wanted TEXT,
  created_at      TEXT NOT NULL,
  client_id       TEXT REFERENCES clients(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_appointments_owner  ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_client ON appointments(client_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date   ON appointments(date);

CREATE TABLE IF NOT EXISTS appointment_services (
  appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  service_id     TEXT NOT NULL REFERENCES services(id)     ON DELETE CASCADE,
  PRIMARY KEY (appointment_id, service_id)
);
CREATE INDEX IF NOT EXISTS idx_appt_services_appt    ON appointment_services(appointment_id);
CREATE INDEX IF NOT EXISTS idx_appt_services_service ON appointment_services(service_id);

CREATE TABLE IF NOT EXISTS appointment_products (
  appointment_id TEXT    NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  product_id     TEXT    NOT NULL REFERENCES products(id)     ON DELETE CASCADE,
  quantity       INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  PRIMARY KEY (appointment_id, product_id)
);
CREATE INDEX IF NOT EXISTS idx_appt_products_appt    ON appointment_products(appointment_id);
CREATE INDEX IF NOT EXISTS idx_appt_products_product ON appointment_products(product_id);

PRAGMA user_version = 3;

