'use strict';
const express = require('express');
const service = require('../services/appointmentService');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res, next) => {
  try { res.json(service.listAppointments(req.userId)); } catch (e) { next(e); }
});

router.get('/:id', requireAuth, (req, res, next) => {
  try { res.json(service.getAppointment(req.params.id)); } catch (e) { next(e); }
});

router.get('/:id/services', requireAuth, (req, res, next) => {
  try { res.json(service.getServicesOf(req.params.id)); } catch (e) { next(e); }
});

router.get('/:id/products', requireAuth, (req, res, next) => {
  try { res.json(service.getProductsOf(req.params.id)); } catch (e) { next(e); }
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const data = { ...req.body, user_id: req.userId };
    res.status(201).json(service.createAppointment(data));
  } catch (e) { next(e); }
});

router.patch('/:id/status', requireAuth, (req, res, next) => {
  try {
    res.json(service.updateStatus(req.params.id, req.body.status));
  } catch (e) { next(e); }
});

module.exports = router;

