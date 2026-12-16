'use strict';

// Сервис для услуг. Инкапсулирует бизнес-правила.
const { models } = require('../../orm');
const { ApiError } = require('../middleware/errors');

function listServices(ownerId) {
  return models.Service.findAll(ownerId);
}

function getService(id) {
  const svc = models.Service.findById(id);
  if (!svc) throw new ApiError(404, 'NOT_FOUND', 'Услуга не найдена');
  return svc;
}

function createService(data) {
  if (!data.name) throw new ApiError(400, 'VALIDATION_ERROR', 'Введите название услуги');
  if (data.price !== undefined && data.price < 0)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Цена не может быть отрицательной');
  if (data.duration !== undefined && data.duration <= 0)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Длительность должна быть положительной');
  return models.Service.create(data);
}

function removeService(id) {
  const svc = models.Service.findById(id);
  if (!svc) throw new ApiError(404, 'NOT_FOUND', 'Услуга не найдена');
  return models.Service.remove(id);
}

module.exports = { listServices, getService, createService, removeService };

