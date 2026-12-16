'use strict';
const express = require('express');
const service = require('../services/productService');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res, next) => {
  try { res.json(service.listProducts(req.userId)); } catch (e) { next(e); }
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const data = { ...req.body, user_id: req.userId };
    res.status(201).json(service.createProduct(data));
  } catch (e) { next(e); }
});

router.delete('/:id', requireAuth, (req, res, next) => {
  try { res.json(service.removeProduct(req.params.id)); } catch (e) { next(e); }
});

module.exports = router;

