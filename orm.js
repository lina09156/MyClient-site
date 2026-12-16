'use strict';

// ============================================================
// MyClient ORM (Object-Relational Mapping)
//
// Слой ORM поверх node:sqlite. Реализует паттерн Repository:
// каждая сущность представлена объектом-моделью с CRUD-методами.
//
// Модели:
//   User, Business, Service, Master, Product, Slot, Client,
//   Appointment, AppointmentService, AppointmentProduct
//
// Каждая модель инкапсулирует SQL-запросы и предоставляет
// бизнес-логический API: findAll, findById, create, update, remove.
// SQL скрыт внутри моделей — прикладной код (server.js) работает
// только с объектами и массивами объектов.
//
// Конфигурация подключения:
//   - СУБД: SQLite, файл MyClient.sqlite в корне проекта
//   - Драйвер: node:sqlite (DatabaseSync), встроенный в Node.js 24+
//   - foreign_keys включён (PRAGMA foreign_keys = ON в db.js)
//   - Строка подключения формируется из пути к файлу БД
//
// Пример использования:
//   const { models } = require('./orm');
//   const svc = models.Service.create({ user_id, name, price });
//   const all = models.Service.findAll(user_id);
// ============================================================

const { queries, uid, resetAll } = require('./db');

// ---------- User ----------
const User = {
  name: 'users',
  findByEmail(email) {
    return queries.getUserByEmail.get(email);
  },
  findById(id) {
    return queries.getUserById.get(id);
  },
  create({ name, email, password }) {
    if (!name || !email || !password) {
      throw new Error('User.create: required name, email, password');
    }
    const id = uid();
    queries.addUser.run(id, name, email, password);
    return { id, name, email };
  }
};

// ---------- Business (singleton, id = 1) ----------
const Business = {
  name: 'business',
  get() {
    return queries.getBusiness.get();
  },
  update({ name, address, cover }) {
    queries.updateBusiness.run(name || '', address || '', cover || '');
    return { ok: true };
  }
};

// ---------- Service ----------
const Service = {
  name: 'services',
  findAll(ownerId) {
    return ownerId ? queries.getServices.all(ownerId) : queries.getServicesAll.all();
  },
  findById(id) {
    return queries.getServiceById.get(id);
  },
  create({ user_id, name, description, duration, price }) {
    if (!name) throw new Error('Service.create: required name');
    const id = uid();
    queries.addService.run(
      id, user_id || null, name, description || '',
      duration || 30, price || 0, 1
    );
    return { id, user_id, name, description: description || '',
             duration: duration || 30, price: price || 0, active: 1 };
  },
  remove(id) {
    queries.deleteService.run(id);
    return { ok: true };
  }
};

// ---------- Master ----------
const Master = {
  name: 'masters',
  findAll(ownerId) {
    return ownerId ? queries.getMasters.all(ownerId) : queries.getMastersAll.all();
  },
  findById(id) {
    return queries.getMasterById.get(id);
  },
  create({ user_id, name, role, color, bio, photo }) {
    if (!name) throw new Error('Master.create: required name');
    const id = uid();
    queries.addMaster.run(
      id, user_id || null, name, role || '',
      color || '#fb7185', bio || '', photo || '', 1
    );
    return { id, user_id, name, role: role || '',
             color: color || '#fb7185', bio: bio || '',
             photo: photo || '', active: 1 };
  },
  remove(id) {
    queries.deleteMaster.run(id);
    return { ok: true };
  }
};

// ---------- Product ----------
const Product = {
  name: 'products',
  findAll(ownerId) {
    return ownerId ? queries.getProducts.all(ownerId) : queries.getProductsAll.all();
  },
  findById(id) {
    return queries.getProductById.get(id);
  },
  create({ user_id, name, price, stock, photo }) {
    if (!name) throw new Error('Product.create: required name');
    const id = uid();
    queries.addProduct.run(
      id, user_id || null, name, price || 0,
      stock || 0, photo || '', 1
    );
    return { id, user_id, name, price: price || 0,
             stock: stock || 0, photo: photo || '', active: 1 };
  },
  remove(id) {
    queries.deleteProduct.run(id);
    return { ok: true };
  }
};

// ---------- Slot ----------
const Slot = {
  name: 'slots',
  findAll(ownerId) {
    return ownerId ? queries.getSlots.all(ownerId) : queries.getSlotsAll.all();
  },
  findById(id) {
    return queries.getSlotById.get(id);
  },
  create({ user_id, master_id, date, time }) {
    if (!date || !time) throw new Error('Slot.create: required date, time');
    const id = uid();
    queries.addSlot.run(id, user_id || null, master_id, date, time);
    return { id, user_id, master_id, date, time, booked: 0 };
  },
  remove(id) {
    queries.deleteSlot.run(id);
    return { ok: true };
  },
  clearAll() {
    queries.clearSlots.run();
    return { ok: true };
  },
  markBooked(id) {
    queries.markSlotBooked.run(id);
    return { ok: true };
  }
};

// ---------- Client ----------
const Client = {
  name: 'clients',
  findAll(ownerId) {
    return ownerId ? queries.getClients.all(ownerId) : queries.getClientsAll.all();
  },
  findById(id) {
    return queries.getClientById.get(id);
  }
};

// ---------- Appointment ----------
const Appointment = {
  name: 'appointments',
  findAll(ownerId) {
    return ownerId ? queries.getAppointments.all(ownerId) : queries.getAppointmentsAll.all();
  },
  findById(id) {
    return queries.getAppointmentById.get(id);
  },
  // data: { user_id, slot_id, service_id, master_id, date, time,
  //         client_name, client_phone, client_email,
  //         products_wanted (Array<string>), status? }
  create(data) {
    if (!data.client_name || !data.date || !data.time) {
      throw new Error('Appointment.create: required client_name, date, time');
    }
    const id = uid();
    const wanted = Array.isArray(data.products_wanted) ? data.products_wanted : [];
    queries.addAppointment.run(
      id,
      data.user_id || null,
      data.slot_id || null,
      data.service_id || null,
      data.master_id || null,
      data.date,
      data.time,
      data.client_name,
      data.client_phone || '',
      data.client_email || '',
      data.status || 'new',
      JSON.stringify(wanted)
    );
    return { id, ...data };
  },
  updateStatus(id, status) {
    queries.updateStatus.run(status, id);
    return { ok: true };
  },
  // Возвращает услуги записи (M:N через appointment_services)
  getServices(appointmentId) {
    return queries.getAppointmentServices(appointmentId);
  },
  // Возвращает товары записи (M:N через appointment_products)
  getProducts(appointmentId) {
    return queries.getAppointmentProducts(appointmentId);
  },
  // Заменяет список услуг записи
  setServices(appointmentId, serviceIds) {
    queries.setAppointmentServices(appointmentId, serviceIds);
    return { ok: true };
  },
  // Заменяет список товаров записи: items = [{ product_id, quantity }]
  setProducts(appointmentId, items) {
    queries.setAppointmentProducts(appointmentId, items);
    return { ok: true };
  }
};

// ---------- AppointmentService (M:N appointments ↔ services) ----------
const AppointmentService = {
  name: 'appointment_services',
  // Возвращает все пары appointment ↔ service
  findAll() {
    // нет прямого owner; берём все строки
    return require('./db').db.prepare('SELECT * FROM appointment_services').all();
  },
  // Создаёт связь «запись ↔ услуга»
  link(appointmentId, serviceId) {
    queries.setAppointmentServices(appointmentId, [serviceId]);
    return { ok: true };
  }
};

// ---------- AppointmentProduct (M:N appointments ↔ products) ----------
const AppointmentProduct = {
  name: 'appointment_products',
  findAll() {
    return require('./db').db.prepare('SELECT * FROM appointment_products').all();
  },
  // Создаёт связь «запись ↔ товар» с количеством
  link(appointmentId, productId, quantity = 1) {
    queries.setAppointmentProducts(appointmentId,
      [{ product_id: productId, quantity }]);
    return { ok: true };
  }
};

// ---------- Публичный API ----------

// models — словарь моделей для использования в прикладном коде.
// queries, uid, resetAll — обратно-совместимый API, чтобы server.js
// продолжал работать без изменений после require('./orm').
const models = {
  User, Business, Service, Master, Product, Slot, Client,
  Appointment, AppointmentService, AppointmentProduct
};

module.exports = {
  models,
  // Backward-compatible API for server.js
  queries,
  uid,
  resetAll
};

