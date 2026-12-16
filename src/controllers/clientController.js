'use strict';
const express = require('express');
const service = require('../services/clientService');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res, next) => {
  try { res.json(service.listClients(req.userId)); } catch (e) { next(e); }
});

router.get('/:id', requireAuth, (req, res, next) => {
  try { res.json(service.getClient(req.params.id)); } catch (e) { next(e); }
});

module.exports = router;

