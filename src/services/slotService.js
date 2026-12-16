'use strict';
const { models, uid } = require('../../orm');
const { ApiError } = require('../middleware/errors');

function listSlots(ownerId) { return models.Slot.findAll(ownerId); }

function getSlot(id) {
  const s = models.Slot.findById(id);
  if (!s) throw new ApiError(404, 'NOT_FOUND', 'Слот не найден');
  return s;
}

function createSlot(data) {
  if (!data.date || !data.time)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Укажите дату и время');
  if (!data.master_id)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Выберите мастера');
  return models.Slot.create(data);
}

function removeSlot(id) {
  const s = models.Slot.findById(id);
  if (!s) throw new ApiError(404, 'NOT_FOUND', 'Слот не найден');
  return models.Slot.remove(id);
}

function clearAll() { return models.Slot.clearAll(); }

module.exports = { listSlots, getSlot, createSlot, removeSlot, clearAll };

