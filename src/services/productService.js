'use strict';
const { models } = require('../../orm');
const { ApiError } = require('../middleware/errors');

function listProducts(ownerId) { return models.Product.findAll(ownerId); }

function getProduct(id) {
  const p = models.Product.findById(id);
  if (!p) throw new ApiError(404, 'NOT_FOUND', 'Товар не найден');
  return p;
}

function createProduct(data) {
  if (!data.name) throw new ApiError(400, 'VALIDATION_ERROR', 'Введите название товара');
  if (data.price !== undefined && data.price < 0)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Цена не может быть отрицательной');
  if (data.stock !== undefined && data.stock < 0)
    throw new ApiError(400, 'VALIDATION_ERROR', 'Остаток не может быть отрицательным');
  return models.Product.create(data);
}

function removeProduct(id) {
  const p = models.Product.findById(id);
  if (!p) throw new ApiError(404, 'NOT_FOUND', 'Товар не найден');
  return models.Product.remove(id);
}

module.exports = { listProducts, getProduct, createProduct, removeProduct };

