'use strict';

// Контроллер аутентификации. Тонкий слой: берёт req.body,
// вызывает authService, возвращает JSON-ответ.
const express = require('express');
const authService = require('../services/authService');

const router = express.Router();

router.post('/register', (req, res, next) => {
  try {
    const user = authService.register(req.body);
    res.status(201).json(user);
  } catch (e) { next(e); }
});

router.post('/login', (req, res, next) => {
  try {
    const user = authService.login(req.body);
    res.status(200).json(user);
  } catch (e) { next(e); }
});

module.exports = router;

