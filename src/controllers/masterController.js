'use strict';
const express = require('express');
const service = require('../services/masterService');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res, next) => {
  try { res.json(service.listMasters(req.userId)); } catch (e) { next(e); }
});

router.post('/', requireAuth, (req, res, next) => {
  try {
    const data = { ...req.body, user_id: req.userId };
    res.status(201).json(service.createMaster(data));
  } catch (e) { next(e); }
});

router.delete('/:id', requireAuth, (req, res, next) => {
  try { res.json(service.removeMaster(req.params.id)); } catch (e) { next(e); }
});

module.exports = router;

