-- ============================================================
-- Миграция 0002: заполнение базы тестовыми данными
-- Данные достаточны для проверки всех CRUD-операций приложения.
-- Запуск: sqlite3 MyClient.sqlite < 0002_seed.sql
-- ============================================================

--.Users (два мастера)
INSERT OR IGNORE INTO users (id, name, email, password, created_at) VALUES
  ('user-1', 'Иван Петров',    'ivan@example.com',  '1234', '2026-01-01T10:00:00Z'),
  ('user-2', 'Мария Сидорова', 'maria@example.com', '1234', '2026-01-02T11:00:00Z');

-- Business (singleton, id = 1)
INSERT OR IGNORE INTO business (id, user_id, name, address, cover) VALUES
  (1, 'user-1', 'Салон красоты MyClient', 'г. Москва, ул. Пушкина 10', '');

-- Services
INSERT OR IGNORE INTO services (id, user_id, name, description, duration, price, active) VALUES
  ('svc-1', 'user-1', 'Мужская стрижка',     'Стрижка с укладкой',          30,  800, 1),
  ('svc-2', 'user-1', 'Женская стрижка',     'Стрижка + укладка феном',     60, 1500, 1),
  ('svc-3', 'user-1', 'Окрашивание',         'Полное окрашивание волос',   120, 3500, 1),
  ('svc-4', 'user-2', 'Маникюр',             'Аппаратный маникюр',          60, 1200, 1),
  ('svc-5', 'user-2', 'Педикюр',             'Стандартный педикюр',         90, 1800, 1);

-- Masters
INSERT OR IGNORE INTO masters (id, user_id, name, role, color, bio, photo, active) VALUES
  ('mst-1', 'user-1', 'Анна Иванова',     'Парикмахер',          '#fb7185', 'Опыт 8 лет',                 '', 1),
  ('mst-2', 'user-1', 'Олег Смирнов',     'Барбер',              '#3b82f6', 'Мужские стрижки',            '', 1),
  ('mst-3', 'user-2', 'Елена Кузнецова',  'Мастер маникюра',     '#8b5cf6', 'Аппаратный маникюр',         '', 1);

-- Products
INSERT OR IGNORE INTO products (id, user_id, name, price, stock, photo, active) VALUES
  ('prd-1', 'user-1', 'Шампунь для волос',     450, 20, '', 1),
  ('prd-2', 'user-1', 'Бальзам-кондиционер',   380, 15, '', 1),
  ('prd-3', 'user-2', 'Крем для рук',          250, 30, '', 1);

-- Slots
INSERT OR IGNORE INTO slots (id, user_id, master_id, date, time, booked) VALUES
  ('slt-1', 'user-1', 'mst-1', '2026-12-20', '10:00', 0),
  ('slt-2', 'user-1', 'mst-1', '2026-12-20', '11:00', 0),
  ('slt-3', 'user-1', 'mst-2', '2026-12-20', '12:00', 0),
  ('slt-4', 'user-1', 'mst-2', '2026-12-20', '13:00', 1),
  ('slt-5', 'user-2', 'mst-3', '2026-12-21', '14:00', 0);

-- Clients
INSERT OR IGNORE INTO clients (id, user_id, name, phone, email, created_at, phone_key, email_key) VALUES
  ('cli-1', 'user-1', 'Дмитрий Васильев', '+7 (999) 123-45-67', 'dmitry@example.com', '2026-12-10T09:00:00Z', '79991234567', 'dmitry@example.com'),
  ('cli-2', 'user-1', 'Ольга Петрова',     '+7 (999) 222-33-44', 'olga@example.com',   '2026-12-11T10:00:00Z', '79992223344', 'olga@example.com'),
  ('cli-3', 'user-2', 'Сергей Николаев',   '+7 (999) 555-66-77', 'sergey@example.com', '2026-12-12T12:00:00Z', '79995556677', 'sergey@example.com');

-- Appointments
INSERT OR IGNORE INTO appointments
  (id, user_id, slot_id, service_id, master_id, date, time,
   client_name, client_phone, client_email, status, products_wanted, created_at, client_id)
VALUES
  ('apt-1', 'user-1', 'slt-4', 'svc-1', 'mst-2', '2026-12-20', '13:00',
   'Дмитрий Васильев', '+7 (999) 123-45-67', 'dmitry@example.com',
   'done', '["prd-1"]', '2026-12-10T09:30:00Z', 'cli-1'),
  ('apt-2', 'user-1', NULL,    'svc-2', 'mst-1', '2026-12-22', '11:00',
   'Ольга Петрова', '+7 (999) 222-33-44', 'olga@example.com',
   'new', '[]', '2026-12-12T10:00:00Z', 'cli-2'),
  ('apt-3', 'user-2', NULL,    'svc-4', 'mst-3', '2026-12-21', '14:00',
   'Сергей Николаев', '+7 (999) 555-66-77', 'sergey@example.com',
   'confirmed', '["prd-3"]', '2026-12-13T11:00:00Z', 'cli-3');

-- M:N appointments ↔ services
INSERT OR IGNORE INTO appointment_services (appointment_id, service_id) VALUES
  ('apt-1', 'svc-1'),
  ('apt-2', 'svc-2'),
  ('apt-3', 'svc-4');

-- M:N appointments ↔ products (с количеством)
INSERT OR IGNORE INTO appointment_products (appointment_id, product_id, quantity) VALUES
  ('apt-1', 'prd-1', 1),
  ('apt-3', 'prd-3', 1);

