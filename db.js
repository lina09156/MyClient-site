'use strict';

// ============================================================
// MyClient — слой доступа к данным (Data Access Layer)
//
// СУБД: SQLite через node:sqlite (DatabaseSync)
// Нормальная форма: 3НФ (см. db/schema.sql и db/README.md)
//
// Связи:
//   1:N — users → services, masters, products, slots, clients, appointments
//         masters → slots, masters → appointments, services → appointments,
//         slots → appointments, clients → appointments, business → users
//   M:N — appointments ↔ services  (appointment_services)
//         appointments ↔ products  (appointment_products)
//
// Ограничения целостности: PRIMARY KEY, NOT NULL, UNIQUE, CHECK, REFERENCES.
// Все ограничения определены в db/schema.sql и применяются к новым таблицам.
// Промежуточные M:N-таблицы создаются с FK и CHECK при запуске.
// ============================================================

const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const sqlitePath = path.join(__dirname, 'MyClient.sqlite');
const jsonPath = path.join(__dirname, 'MyClient.json');
const db = new DatabaseSync(sqlitePath);
db.exec('PRAGMA busy_timeout = 5000');
db.exec('PRAGMA foreign_keys = ON');

function uid() {
  return randomUUID();
}

const businessDefaults = {
  id: 1, user_id: null, name: '', address: '', cover: ''
};

// Определение основных таблиц.
// Имена таблиц и полей задаются только здесь, значения передаются через
// параметры SQLite. Связи по ID сохранены из предыдущей версии проекта.
// Внешние ключи, CHECK и NOT NULL указаны в db/schema.sql (эталонная схема).
// Для уже существующих таблиц SQLite оставляет их структуру без изменений
// (CREATE TABLE IF NOT EXISTS); новые M:N-таблицы создаются с полным набором
// ограничений.
const schema = {
  users: {
    id: 'TEXT PRIMARY KEY NOT NULL',
    name: 'TEXT', email: 'TEXT UNIQUE', password: 'TEXT', created_at: 'TEXT'
  },
  business: {
    id: 'INTEGER PRIMARY KEY CHECK (id = 1)',
    user_id: 'TEXT', name: 'TEXT', address: 'TEXT', cover: 'TEXT'
  },
  services: {
    id: 'TEXT PRIMARY KEY NOT NULL', user_id: 'TEXT', name: 'TEXT',
    description: 'TEXT', duration: 'INTEGER', price: 'REAL', active: 'INTEGER'
  },
  masters: {
    id: 'TEXT PRIMARY KEY NOT NULL', user_id: 'TEXT', name: 'TEXT',
    role: 'TEXT', color: 'TEXT', bio: 'TEXT', photo: 'TEXT', active: 'INTEGER'
  },
  products: {
    id: 'TEXT PRIMARY KEY NOT NULL', user_id: 'TEXT', name: 'TEXT',
    price: 'REAL', stock: 'INTEGER', photo: 'TEXT', active: 'INTEGER'
  },
  slots: {
    id: 'TEXT PRIMARY KEY NOT NULL', user_id: 'TEXT', master_id: 'TEXT',
    date: 'TEXT', time: 'TEXT', booked: 'INTEGER'
  },
  clients: {
    id: 'TEXT PRIMARY KEY NOT NULL', user_id: 'TEXT',
    name: 'TEXT', phone: 'TEXT', email: 'TEXT', created_at: 'TEXT',
    phone_key: 'TEXT', email_key: 'TEXT'
  },
  appointments: {
    id: 'TEXT PRIMARY KEY NOT NULL', user_id: 'TEXT', slot_id: 'TEXT',
    service_id: 'TEXT', master_id: 'TEXT', date: 'TEXT', time: 'TEXT',
    client_name: 'TEXT', client_phone: 'TEXT', client_email: 'TEXT',
    status: 'TEXT', products_wanted: 'TEXT', created_at: 'TEXT',
    client_id: 'TEXT REFERENCES clients(id)'
  }
};

// Промежуточные таблицы для M:N связей.
// Создаются с полным набором FK и CHECK ограничений (см. db/schema.sql).
const m2mTables = {
  appointment_services: {
    createSql: `CREATE TABLE IF NOT EXISTS appointment_services (
      appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
      service_id     TEXT NOT NULL REFERENCES services(id)     ON DELETE CASCADE,
      PRIMARY KEY (appointment_id, service_id)
    )`,
    insertSql: `INSERT OR IGNORE INTO appointment_services
      (appointment_id, service_id) VALUES (?, ?)`,
    deleteForApptSql: `DELETE FROM appointment_services WHERE appointment_id = ?`
  },
  appointment_products: {
    createSql: `CREATE TABLE IF NOT EXISTS appointment_products (
      appointment_id TEXT NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
      product_id     TEXT NOT NULL REFERENCES products(id)     ON DELETE CASCADE,
      quantity       INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
      PRIMARY KEY (appointment_id, product_id)
    )`,
    insertSql: `INSERT OR IGNORE INTO appointment_products
      (appointment_id, product_id, quantity) VALUES (?, ?, ?)`,
    deleteForApptSql: `DELETE FROM appointment_products WHERE appointment_id = ?`
  }
};

const ownerTables = ['services', 'masters', 'products', 'slots', 'appointments'];

function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function bind(value) {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return Number(value);
  return value;
}

function readLegacy() {
  let raw;
  try {
    raw = fs.readFileSync(jsonPath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  const data = JSON.parse(raw.replace(/^\uFEFF/, ''));
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('В MyClient.json ожидался объект данных.');
  }
  return data;
}

const insert = {};

function contact(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function findOrCreateClient(owner, name, phone, email, createdAt) {
  const cleanName = contact(name);
  const cleanPhone = contact(phone);
  const cleanEmail = contact(email);
  let phoneKey = cleanPhone.replace(/\D/g, '');
  if (phoneKey.length === 11 && phoneKey.startsWith('8')) {
    phoneKey = '7' + phoneKey.slice(1);
  }
  const emailKey = cleanEmail.toLowerCase();
  const match = phoneKey
    ? db.prepare('SELECT id FROM clients WHERE user_id IS ? AND phone_key = ? ORDER BY id LIMIT 1')
        .get(bind(owner), phoneKey)
    : emailKey
      ? db.prepare("SELECT id FROM clients WHERE user_id IS ? AND email_key = ? AND phone_key = '' ORDER BY id LIMIT 1")
          .get(bind(owner), emailKey)
      : null;
  if (match) return match.id;

  const id = uid();
  insert.clients.run(id, bind(owner), cleanName, cleanPhone, cleanEmail,
    createdAt || new Date().toISOString(), phoneKey, emailKey);
  return id;
}

try {
  const version = db.prepare('PRAGMA user_version').get().user_version;
  if (![0, 1, 2, 3, 4].includes(version)) {
    throw new Error('Неподдерживаемая версия MyClient.sqlite: ' + version);
  }

  transaction(() => {
    // Основные таблицы
    for (const [table, definition] of Object.entries(schema)) {
      const fields = Object.keys(definition);
      const columns = fields.map(field => `${field} ${definition[field]}`);
      db.exec(`CREATE TABLE IF NOT EXISTS ${table} (${columns.join(', ')})`);
      if (table === 'appointments' &&
          !db.prepare('PRAGMA table_info(appointments)').all().some(col => col.name === 'client_id')) {
        db.exec('ALTER TABLE appointments ADD COLUMN client_id TEXT REFERENCES clients(id)');
      }
      const placeholders = fields.map(() => '?').join(', ');
      insert[table] = db.prepare(
        `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${placeholders})`
      );
    }

    // M:N промежуточные таблицы
    for (const [name, def] of Object.entries(m2mTables)) {
      db.exec(def.createSql);
      insert[name] = db.prepare(def.insertSql);
    }

    // Индексы
    for (const table of ownerTables) {
      db.exec(`CREATE INDEX IF NOT EXISTS idx_${table}_owner ON ${table} (user_id)`);
    }
    db.exec('CREATE INDEX IF NOT EXISTS idx_clients_owner_phone ON clients(user_id, phone_key)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_clients_owner_email ON clients(user_id, email_key)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_appointments_client ON appointments(client_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(date)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_slots_master ON slots(master_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_slots_date ON slots(date)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_appt_services_appt ON appointment_services(appointment_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_appt_services_service ON appointment_services(service_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_appt_products_appt ON appointment_products(appointment_id)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_appt_products_product ON appointment_products(product_id)');

    // Миграция v0 → v1: импорт из старого MyClient.json
    if (version === 0) {
      const old = readLegacy();
      const oldBusiness = old?.business;
      if (oldBusiness != null &&
          (typeof oldBusiness !== 'object' || Array.isArray(oldBusiness))) {
        throw new Error('В MyClient.json поле business должно быть объектом.');
      }
      const business = { ...businessDefaults, ...oldBusiness, id: 1 };
      insert.business.run(1, bind(business.user_id), bind(business.name),
        bind(business.address), bind(business.cover));

      for (const table of ['users', ...ownerTables]) {
        const rows = old?.[table] ?? [];
        if (!Array.isArray(rows)) {
          throw new Error(`В MyClient.json поле ${table} должно быть массивом.`);
        }
        const fields = Object.keys(schema[table]);
        for (const row of rows) {
          if (!row || typeof row !== 'object' || Array.isArray(row) ||
              typeof row.id !== 'string' || !row.id) {
            throw new Error(`В разделе ${table} найдена запись без корректного ID.`);
          }
          const values = fields.map(field => {
            if (table === 'appointments' && field === 'client_id') return null;
            const value = row[field];
            if (field === 'products_wanted' && Array.isArray(value)) {
              return JSON.stringify(value);
            }
            return bind(value);
          });
          insert[table].run(...values);
        }
      }
    }

    // Миграция v1 → v2: заполнение appointments.client_id
    if (version < 2) {
      const oldVisits = db.prepare(`SELECT id, user_id, client_name, client_phone,
        client_email, created_at FROM appointments WHERE client_id IS NULL ORDER BY created_at, id`).all();
      const link = db.prepare('UPDATE appointments SET client_id = ? WHERE id = ?');
      for (const visit of oldVisits) {
        const clientId = findOrCreateClient(visit.user_id, visit.client_name,
          visit.client_phone, visit.client_email, visit.created_at);
        link.run(clientId, visit.id);
      }
      db.exec('PRAGMA user_version = 2');
    }

    // Миграция v2 → v3: заполнение M:N промежуточных таблиц из существующих
    // записей appointments. Поле products_wanted остаётся для обратной
    // совместимости; M:N-таблицы становятся каноническим хранилищем.
    if (version < 3) {
      const rows = db.prepare(`SELECT id, service_id, products_wanted
        FROM appointments
        WHERE service_id IS NOT NULL
           OR (products_wanted IS NOT NULL AND products_wanted != '' AND products_wanted != '[]')`).all();
      for (const row of rows) {
        if (row.service_id) {
          insert.appointment_services.run(row.id, row.service_id);
        }
        let wanted = [];
        if (row.products_wanted) {
          try { wanted = JSON.parse(row.products_wanted); } catch (e) { wanted = []; }
        }
        if (Array.isArray(wanted)) {
          for (const pid of wanted) {
            if (pid) insert.appointment_products.run(row.id, pid, 1);
          }
        }
      }
      db.exec('PRAGMA user_version = 3');
    }

    // Миграция v3 -> v4: multi-tenant business_name
    // Каждый мастер имеет СВОЁ название бизнеса (users.business_name).
    if (version < 4) {
      const cols = db.prepare('PRAGMA table_info(users)').all();
      if (!cols.some(col => col.name === 'business_name')) {
        db.exec('ALTER TABLE users ADD COLUMN business_name TEXT');
      }
      db.exec('PRAGMA user_version = 4');
    }
  });
} catch (error) {
  db.close();
  throw new Error('Не удалось подготовить SQLite для MyClient: ' + error.message, {
    cause: error
  });
}

function mutation(sql) {
  const stmt = db.prepare(sql);
  return { run: (...values) => stmt.run(...values.map(bind)) };
}

function append(table, map = values => values) {
  return { run: (...values) => insert[table].run(...map(values).map(bind)) };
}

function getOne(sql) {
  const stmt = db.prepare(sql);
  return { get: (...values) => stmt.get(...values.map(bind)) ?? null };
}

function lists(table, compare) {
  const byOwner = db.prepare(`SELECT * FROM ${table} WHERE user_id = ?`);
  const all = db.prepare(`SELECT * FROM ${table}`);
  return [
    { all: ownerId => byOwner.all(bind(ownerId)).sort(compare) },
    { all: () => all.all().sort(compare) }
  ];
}

const byName = (a, b) => String(a.name ?? '').localeCompare(String(b.name ?? ''));
const byTime = (a, b) => `${a.date ?? ''}${a.time ?? ''}`
  .localeCompare(`${b.date ?? ''}${b.time ?? ''}`);

const [getServices, getServicesAll] = lists('services', byName);
const [getMasters, getMastersAll] = lists('masters', byName);
const [getProducts, getProductsAll] = lists('products', byName);
const [getSlots, getSlotsAll] = lists('slots', byTime);
const [getAppointments, getAppointmentsAll] = lists('appointments', (a, b) => byTime(b, a));

// Prepared statements для очистки M:N при перезаписи записи
const clearApptServices = db.prepare(m2mTables.appointment_services.deleteForApptSql);
const clearApptProducts = db.prepare(m2mTables.appointment_products.deleteForApptSql);

const queries = {
  addUser: append('users', ([id, name, email, password]) =>
    [id, name, email, password, new Date().toISOString()]),
  getUserByEmail: getOne('SELECT * FROM users WHERE email = ?'),
  getUserById: getOne('SELECT * FROM users WHERE id = ?'),
  getUserBusinessName: getOne('SELECT business_name AS name FROM users WHERE id = ?'),
  updateUserBusinessName: mutation('UPDATE users SET business_name = ? WHERE id = ?'),

  getBusiness: getOne('SELECT * FROM business WHERE id = 1'),
  updateBusiness: mutation('UPDATE business SET name = ?, address = ?, cover = ? WHERE id = 1'),

  getServices, getServicesAll,
  getServiceById: getOne('SELECT * FROM services WHERE id = ?'),
  addService: append('services'),
  deleteService: mutation('DELETE FROM services WHERE id = ?'),

  getMasters, getMastersAll,
  getMasterById: getOne('SELECT * FROM masters WHERE id = ?'),
  addMaster: append('masters'),
  deleteMaster: mutation('DELETE FROM masters WHERE id = ?'),
  updateMaster: mutation('UPDATE masters SET name = ?, role = ?, color = ?, bio = ?, photo = ? WHERE id = ?'),

  getProducts, getProductsAll,
  getProductById: getOne('SELECT * FROM products WHERE id = ?'),
  addProduct: append('products'),
  deleteProduct: mutation('DELETE FROM products WHERE id = ?'),

  getSlots, getSlotsAll,
  getSlotById: getOne('SELECT * FROM slots WHERE id = ?'),
  addSlot: append('slots', ([id, userId, masterId, date, time]) =>
    [id, userId, masterId, date, time, 0]),
  deleteSlot: mutation('DELETE FROM slots WHERE id = ?'),
  clearSlots: mutation('DELETE FROM slots'),
  markSlotBooked: mutation('UPDATE slots SET booked = 1 WHERE id = ?'),

  getClients: { all: ownerId => db.prepare('SELECT * FROM clients WHERE user_id IS ?').all(bind(ownerId)) },
  getClientsAll: { all: () => db.prepare('SELECT * FROM clients').all() },
  getClientById: getOne('SELECT * FROM clients WHERE id = ?'),

  getAppointments, getAppointmentsAll,
  getAppointmentById: getOne('SELECT * FROM appointments WHERE id = ?'),
  addAppointment: { run: (...values) => transaction(() => {
    const [id, owner, slotId, serviceId, masterId, date, time,
      name, phone, email, status, productsWanted] = values;
    const createdAt = new Date().toISOString();
    const clientId = findOrCreateClient(owner, name, phone, email, createdAt);
    insert.appointments.run(...values.map(bind), createdAt, clientId);
    if (slotId) queries.markSlotBooked.run(slotId);
    // M:N: услуги записи
    if (serviceId) insert.appointment_services.run(id, serviceId);
    // M:N: товары записи (products_wanted — массив ID продуктов)
    if (productsWanted) {
      let wanted = [];
      try { wanted = JSON.parse(productsWanted); } catch (e) { wanted = []; }
      if (Array.isArray(wanted)) {
        for (const pid of wanted) {
          if (pid) insert.appointment_products.run(id, pid, 1);
        }
      }
    }
    return clientId;
  }) },
  // Замена M:N связей для записи (для ORM update)
  setAppointmentServices: (appointmentId, serviceIds) => {
    clearApptServices.run(bind(appointmentId));
    for (const sid of serviceIds) insert.appointment_services.run(appointmentId, sid);
  },
  setAppointmentProducts: (appointmentId, items) => {
    clearApptProducts.run(bind(appointmentId));
    for (const it of items) {
      insert.appointment_products.run(appointmentId, it.product_id, it.quantity || 1);
    }
  },
  getAppointmentServices: (appointmentId) =>
    db.prepare(`SELECT s.* FROM services s
      JOIN appointment_services a ON a.service_id = s.id
      WHERE a.appointment_id = ?`).all(bind(appointmentId)),
  getAppointmentProducts: (appointmentId) =>
    db.prepare(`SELECT p.*, a.quantity FROM products p
      JOIN appointment_products a ON a.product_id = p.id
      WHERE a.appointment_id = ?`).all(bind(appointmentId)),
  updateStatus: mutation('UPDATE appointments SET status = ? WHERE id = ?')
};

function resetAll() {
  transaction(() => {
    // Сначала M:N (FK CASCADE сработал бы, но очищаем явно для порядка)
    db.exec('DELETE FROM appointment_services');
    db.exec('DELETE FROM appointment_products');
    for (const table of ownerTables) db.exec(`DELETE FROM ${table}`);
    db.exec('DELETE FROM clients');
    db.exec("UPDATE business SET user_id = NULL, name = '', address = '', cover = '' WHERE id = 1");
  });
}

module.exports = { queries, uid, resetAll, db };

