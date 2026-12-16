'use strict';
const { models } = require('../../orm');
const { ApiError } = require('../middleware/errors');

function listClients(ownerId) { return models.Client.findAll(ownerId); }

function getClient(id) {
  const c = models.Client.findById(id);
  if (!c) throw new ApiError(404, 'NOT_FOUND', 'Клиент не найден');
  return c;
}

module.exports = { listClients, getClient };

