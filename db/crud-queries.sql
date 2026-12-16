-- ============================================================
-- MyClient — SQL-запросы CRUD для всех сущностей
-- Каждая сущность сопровождается операциями Create, Read,
-- Update, Delete. Запросы параметризованы (?) и готовы к
-- использованию через prepared statements.
-- ============================================================

-- ============================================================
-- USERS
-- ============================================================

-- Create
INSERT INTO users (id, name, email, password, created_at)
VALUES (?, ?, ?, ?, ?);

-- Read all
SELECT * FROM users ORDER BY created_at;

-- Read by id
SELECT * FROM users WHERE id = ?;

-- Read by email (для входа)
SELECT * FROM users WHERE email = ?;

-- Update (имя/пароль)
UPDATE users SET name = ?, password = ? WHERE id = ?;

-- Delete
DELETE FROM users WHERE id = ?;


-- ============================================================
-- BUSINESS (singleton, id = 1)
-- ============================================================

-- Create (один раз при инициализации)
INSERT INTO business (id, user_id, name, address, cover)
VALUES (1, ?, ?, ?, ?);

-- Read
SELECT * FROM business WHERE id = 1;

-- Update
UPDATE business SET name = ?, address = ?, cover = ? WHERE id = 1;

-- Delete (обычно не используется, но для полноты)
DELETE FROM business WHERE id = 1;


-- ============================================================
-- SERVICES
-- ============================================================

-- Create
INSERT INTO services (id, user_id, name, description, duration, price, active)
VALUES (?, ?, ?, ?, ?, ?, ?);

-- Read all
SELECT * FROM services ORDER BY name;

-- Read by owner (мульти-тенант)
SELECT * FROM services WHERE user_id = ? ORDER BY name;

-- Read by id
SELECT * FROM services WHERE id = ?;

-- Update
UPDATE services
SET name = ?, description = ?, duration = ?, price = ?, active = ?
WHERE id = ?;

-- Delete
DELETE FROM services WHERE id = ?;


-- ============================================================
-- MASTERS
-- ============================================================

-- Create
INSERT INTO masters (id, user_id, name, role, color, bio, photo, active)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);

-- Read all
SELECT * FROM masters ORDER BY name;

-- Read by owner
SELECT * FROM masters WHERE user_id = ? ORDER BY name;

-- Read by id
SELECT * FROM masters WHERE id = ?;

-- Update
UPDATE masters
SET name = ?, role = ?, color = ?, bio = ?, photo = ?, active = ?
WHERE id = ?;

-- Delete
DELETE FROM masters WHERE id = ?;


-- ============================================================
-- PRODUCTS
-- ============================================================

-- Create
INSERT INTO products (id, user_id, name, price, stock, photo, active)
VALUES (?, ?, ?, ?, ?, ?, ?);

-- Read all
SELECT * FROM products ORDER BY name;

-- Read by owner
SELECT * FROM products WHERE user_id = ? ORDER BY name;

-- Read by id
SELECT * FROM products WHERE id = ?;

-- Update
UPDATE products
SET name = ?, price = ?, stock = ?, photo = ?, active = ?
WHERE id = ?;

-- Update stock (после продажи)
UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?;

-- Delete
DELETE FROM products WHERE id = ?;


-- ============================================================
-- SLOTS
-- ============================================================

-- Create
INSERT INTO slots (id, user_id, master_id, date, time, booked)
VALUES (?, ?, ?, ?, ?, 0);

-- Read all
SELECT * FROM slots ORDER BY date, time;

-- Read by owner
SELECT * FROM slots WHERE user_id = ? ORDER BY date, time;

-- Read by master
SELECT * FROM slots WHERE master_id = ? AND date = ? ORDER BY time;

-- Read free slots
SELECT * FROM slots WHERE user_id = ? AND booked = 0 ORDER BY date, time;

-- Read by id
SELECT * FROM slots WHERE id = ?;

-- Update booked
UPDATE slots SET booked = 1 WHERE id = ?;
UPDATE slots SET booked = 0 WHERE id = ?;

-- Delete one
DELETE FROM slots WHERE id = ?;

-- Delete all
DELETE FROM slots;


-- ============================================================
-- CLIENTS
-- ============================================================

-- Create
INSERT INTO clients (id, user_id, name, phone, email, created_at, phone_key, email_key)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);

-- Read by owner
SELECT * FROM clients WHERE user_id IS ? ORDER BY name;

-- Read all
SELECT * FROM clients ORDER BY name;

-- Read by id
SELECT * FROM clients WHERE id = ?;

-- Find by phone (для дедупликации)
SELECT id FROM clients WHERE user_id IS ? AND phone_key = ? LIMIT 1;

-- Update
UPDATE clients SET name = ?, phone = ?, email = ? WHERE id = ?;

-- Delete
DELETE FROM clients WHERE id = ?;


-- ============================================================
-- APPOINTMENTS
-- ============================================================

-- Create
INSERT INTO appointments
  (id, user_id, slot_id, service_id, master_id, date, time,
   client_name, client_phone, client_email, status,
   products_wanted, created_at, client_id)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- Read all
SELECT * FROM appointments ORDER BY date DESC, time DESC;

-- Read by owner
SELECT * FROM appointments WHERE user_id = ? ORDER BY date DESC, time DESC;

-- Read by id
SELECT * FROM appointments WHERE id = ?;

-- Read by date
SELECT * FROM appointments WHERE user_id = ? AND date = ? ORDER BY time;

-- Update status
UPDATE appointments SET status = ? WHERE id = ?;

-- Update (общий)
UPDATE appointments
SET slot_id = ?, service_id = ?, master_id = ?, date = ?, time = ?, status = ?
WHERE id = ?;

-- Delete
DELETE FROM appointments WHERE id = ?;


-- ============================================================
-- APPOINTMENT_SERVICES (M:N: appointments ↔ services)
-- ============================================================

-- Create link
INSERT OR IGNORE INTO appointment_services (appointment_id, service_id)
VALUES (?, ?);

-- Read services of appointment
SELECT s.* FROM services s
JOIN appointment_services a ON a.service_id = s.id
WHERE a.appointment_id = ?;

-- Read appointments of service
SELECT a.* FROM appointments a
JOIN appointment_services s ON s.appointment_id = a.id
WHERE s.service_id = ?;

-- Replace all services for appointment
DELETE FROM appointment_services WHERE appointment_id = ?;
INSERT OR IGNORE INTO appointment_services (appointment_id, service_id)
VALUES (?, ?); -- повторить для каждого service_id

-- Delete one link
DELETE FROM appointment_services
WHERE appointment_id = ? AND service_id = ?;

-- Delete all links for appointment (CASCADE сработает автоматически)
DELETE FROM appointment_services WHERE appointment_id = ?;


-- ============================================================
-- APPOINTMENT_PRODUCTS (M:N: appointments ↔ products)
-- ============================================================

-- Create link with quantity
INSERT OR IGNORE INTO appointment_products (appointment_id, product_id, quantity)
VALUES (?, ?, ?);

-- Read products of appointment
SELECT p.*, a.quantity FROM products p
JOIN appointment_products a ON a.product_id = p.id
WHERE a.appointment_id = ?;

-- Read appointments of product
SELECT a.* FROM appointments a
JOIN appointment_products p ON p.appointment_id = a.id
WHERE p.product_id = ?;

-- Update quantity
UPDATE appointment_products
SET quantity = ?
WHERE appointment_id = ? AND product_id = ?;

-- Replace all products for appointment
DELETE FROM appointment_products WHERE appointment_id = ?;
INSERT OR IGNORE INTO appointment_products (appointment_id, product_id, quantity)
VALUES (?, ?, ?); -- повторить для каждого товара

-- Delete one link
DELETE FROM appointment_products
WHERE appointment_id = ? AND product_id = ?;

-- Delete all links for appointment
DELETE FROM appointment_products WHERE appointment_id = ?;


-- ============================================================
-- Аналитические запросы (используются в админке)
-- ============================================================

-- Записи на сегодня
SELECT * FROM appointments WHERE date = date('now') ORDER BY time;

-- Количество записей по статусам
SELECT status, COUNT(*) AS cnt
FROM appointments
GROUP BY status;

-- Выручка за период (по выполненным записям)
SELECT
  COALESCE(SUM(s.price), 0) AS services_revenue,
  COALESCE(SUM(p.price * ap.quantity), 0) AS products_revenue
FROM appointments a
LEFT JOIN appointment_services aps ON aps.appointment_id = a.id
LEFT JOIN services s ON s.id = aps.service_id
LEFT JOIN appointment_products ap ON ap.appointment_id = a.id
LEFT JOIN products p ON p.id = ap.product_id
WHERE a.status = 'done'
  AND a.date BETWEEN ? AND ?;

-- Топ клиентов по числу визитов
SELECT c.name, c.phone, COUNT(a.id) AS visits, SUM(s.price) AS spent
FROM clients c
JOIN appointments a ON a.client_id = c.id
LEFT JOIN appointment_services aps ON aps.appointment_id = a.id
LEFT JOIN services s ON s.id = aps.service_id
GROUP BY c.id
ORDER BY visits DESC
LIMIT 10;

-- Свободные слоты на ближайшие 7 дней
SELECT s.*, m.name AS master_name
FROM slots s
JOIN masters m ON m.id = s.master_id
WHERE s.booked = 0
  AND s.date BETWEEN date('now') AND date('now', '+7 days')
ORDER BY s.date, s.time;

