'use strict';
const { models } = require('../../orm');
const { ApiError } = require('../middleware/errors');

function listMasters(ownerId) { return models.Master.findAll(ownerId); }

function getMaster(id) {
  const m = models.Master.findById(id);
  if (!m) throw new ApiError(404, 'NOT_FOUND', 'Мастер не найден');
  return m;
}

function createMaster(data) {
  if (!data.name) throw new ApiError(400, 'VALIDATION_ERROR', 'Введите имя мастера');
  return models.Master.create(data);
}

function removeMaster(id) {
  const m = models.Master.findById(id);
  if (!m) throw new ApiError(404, 'NOT_FOUND', 'Мастер не найден');
  return models.Master.remove(id);
}

module.exports = { listMasters, getMaster, createMaster, removeMaster };

