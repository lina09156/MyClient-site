'use strict';
const express = require('express');
const service = require('../services/slotService');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res, next) => {
  try { res.json(service.listSlots(req.userId)); } catch (e) { next(e); }
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const data = { ...req.body, user_id: req.userId };
    res.status(201).json(service.createSlot(data));
  } catch (e) { next(e); }
});

router.delete('/:id', requireAuth, (req, res, next) => {
  try { res.json(service.removeSlot(req.params.id)); } catch (e) { next(e); }
});

router.post('/clear', requireAuth, (req, res, next) => {
  try { res.json(service.clearAll()); } catch (e) { next(e); }
});

module.exports = router;

