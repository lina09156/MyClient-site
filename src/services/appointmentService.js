'use strict';

// ============================================================
// Сервис записей — главный бизнес-объект.
// Реализует правила:
//   - клиент обязателен (имя, телефон, email)
//   - статус может быть только из перечисления
//   - при создании записи слот помечается занятым
//   - услуги и товары сохраняются через M:N-связи
// ============================================================

const { models, uid } = require('../../orm');
const { ApiError } = require('../middleware/errors');

const STATUSES = ['new', 'confirmed', 'done', 'canceled'];

function listAppointments(ownerId) {
  return models.Appointment.findAll(ownerId);
}

function getAppointment(id) {
  const a = models.Appointment.findById(id);
  if (!a) throw new ApiError(404, 'NOT_FOUND', 'Запись не найдена');
  return a;
}

function createAppointment(data) {
  if (!data.client_name) throw new ApiError(400, 'VALIDATION_ERROR', 'Имя клиента обязательно');
  if (!data.date || !data.time) throw new ApiError(400, 'VALIDATION_ERROR', 'Укажите дату и время');
  if (!data.client_phone && !data.client_email)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Укажите телефон или email клиента');

  // Проверка существования мастера и услуги
  if (data.master_id) {
    const m = models.Master.findById(data.master_id);
    if (!m) throw new ApiError(404, 'NOT_FOUND', 'Мастер не найден');
  }
  if (data.service_id) {
    const s = models.Service.findById(data.service_id);
    if (!s) throw new ApiError(404, 'NOT_FOUND', 'Услуга не найдена');
  }
  if (data.slot_id) {
    const sl = models.Slot.findById(data.slot_id);
    if (!sl) throw new ApiError(404, 'NOT_FOUND', 'Слот не найден');
    if (sl.booked) throw new ApiError(409, 'SLOT_BOOKED', 'Слот уже занят');
  }

  return models.Appointment.create(data);
}

function updateStatus(id, status) {
  if (!STATUSES.includes(status)) {
    throw new ApiError(400, 'VALIDATION_ERROR',
      `Статус должен быть одним из: ${STATUSES.join(', ')}`);
  }
  const a = models.Appointment.findById(id);
  if (!a) throw new ApiError(404, 'NOT_FOUND', 'Запись не найдена');
  return models.Appointment.updateStatus(id, status);
}

function getServicesOf(id) {
  const a = models.Appointment.findById(id);
  if (!a) throw new ApiError(404, 'NOT_FOUND', 'Запись не найдена');
  return models.Appointment.getServices(id);
}

function getProductsOf(id) {
  const a = models.Appointment.findById(id);
  if (!a) throw new ApiError(404, 'NOT_FOUND', 'Запись не найдена');
  return models.Appointment.getProducts(id);
}

module.exports = {
  listAppointments, getAppointment, createAppointment,
  updateStatus, getServicesOf, getProductsOf,
  STATUSES
};

