-- ============================================================
-- Миграция 0003: добавление M:N промежуточных таблиц
-- в существующую базу (без потери данных).
--
-- Применяется к базам, созданным до введения M:N-связей
-- (PRAGMA user_version < 3). Идемпотентна: CREATE TABLE IF NOT EXISTS.
--
-- Запуск: sqlite3 MyClient.sqlite < 0003_add_m2m_tables.sql
-- ============================================================

PRAGMA foreign_keys = ON;

-- M:N: appointments ↔ services
CREATE TABLE IF NOT EXISTS appointment_services (
  appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  service_id     TEXT NOT NULL REFERENCES services(id)     ON DELETE CASCADE,
  PRIMARY KEY (appointment_id, service_id)
);
CREATE INDEX IF NOT EXISTS idx_appt_services_appt    ON appointment_services(appointment_id);
CREATE INDEX IF NOT EXISTS idx_appt_services_service ON appointment_services(service_id);

-- M:N: appointments ↔ products
CREATE TABLE IF NOT EXISTS appointment_products (
  appointment_id TEXT    NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  product_id     TEXT    NOT NULL REFERENCES products(id)     ON DELETE CASCADE,
  quantity       INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  PRIMARY KEY (appointment_id, product_id)
);
CREATE INDEX IF NOT EXISTS idx_appt_products_appt    ON appointment_products(appointment_id);
CREATE INDEX IF NOT EXISTS idx_appt_products_product ON appointment_products(product_id);

-- Обратное заполнение M:N таблиц из существующих appointments:
--   - appointment_services: из поля service_id
--   - appointment_products: из JSON-массива products_wanted
INSERT OR IGNORE INTO appointment_services (appointment_id, service_id)
  SELECT id, service_id FROM appointments WHERE service_id IS NOT NULL;

INSERT OR IGNORE INTO appointment_products (appointment_id, product_id, quantity)
  SELECT a.id, je.value, 1
  FROM appointments a, json_each(a.products_wanted) je
  WHERE a.products_wanted IS NOT NULL
    AND a.products_wanted != ''
    AND a.products_wanted != '[]';

PRAGMA user_version = 3;

