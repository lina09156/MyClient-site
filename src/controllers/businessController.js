'use strict';
const express = require('express');
const svc = require('../services/businessService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try { res.json(svc.getBusiness()); } catch (e) { next(e); }
});

router.post('/', (req, res, next) => {
  try { res.json(svc.updateBusiness(req.body)); } catch (e) { next(e); }
});

module.exports = router;

