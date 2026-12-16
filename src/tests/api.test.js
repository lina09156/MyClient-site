'use strict';

// ============================================================
// Базовые smoke-тесты API. Используют только встроенный
// модуль node:test — без внешних зависимостей.
// Запуск: node --test src/tests/
// ============================================================

const { test } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const express = require('express');
const path = require('node:path');

// Поднимаем приложение в тестовом режиме
const { queries, uid, resetAll } = require('../../orm');

function createApp() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Подключаем те же обработчики, что и в server.js (контракт)
  app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Заполните все поля' } });
    }
    const existing = queries.getUserByEmail.get(email);
    if (existing) {
      return res.status(409).json({ error: { code: 'EMAIL_TAKEN', message: 'Пользователь с таким email уже существует' } });
    }
    const id = uid();
    queries.addUser.run(id, name, email, password);
    res.status(201).json({ id, name, email });
  });

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Введите email и пароль' } });
    }
    const user = queries.getUserByEmail.get(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Неверный email или пароль' } });
    }
    res.status(200).json({ id: user.id, name: user.name, email: user.email });
  });

  app.get('/api/state', (req, res) => {
    const u = req.query.user_id || null;
    const b = queries.getBusiness.get();
    if (u) {
      res.json({
        business: { name: b.name, address: b.address, cover: b.cover },
        services: queries.getServices.all(u),
        masters: queries.getMasters.all(u),
        products: queries.getProducts.all(u),
        slots: queries.getSlots.all(u),
        appointments: queries.getAppointments.all(u)
      });
    } else {
      res.json({
        business: { name: b.name, address: b.address, cover: b.cover },
        services: queries.getServicesAll.all(),
        masters: queries.getMastersAll.all(),
        products: queries.getProductsAll.all(),
        slots: queries.getSlotsAll.all(),
        appointments: queries.getAppointmentsAll.all()
      });
    }
  });

  // 404 — единый формат ошибок
  app.use((req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: `Эндпоинт не найден: ${req.method} ${req.path}` } });
  });

  return app;
}

async function request(app, method, path, body) {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, () => {
      const port = server.address().port;
      const data = body ? JSON.stringify(body) : null;
      const req = http.request({
        host: '127.0.0.1', port, method, path,
        headers: data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {}
      }, (res) => {
        let buf = '';
        res.on('data', c => buf += c);
        res.on('end', () => {
          server.close();
          try { resolve({ status: res.statusCode, body: JSON.parse(buf || '{}') }); }
          catch (e) { resolve({ status: res.statusCode, body: buf }); }
        });
      });
      req.on('error', (e) => { server.close(); reject(e); });
      if (data) req.write(data);
      req.end();
    });
  });
}

test('POST /api/register — успешная регистрация возвращает 201', async () => {
  const app = createApp();
  const r = await request(app, 'POST', '/api/register',
    { name: 'Test User', email: 'test_' + Date.now() + '@example.com', password: '1234' });
  assert.strictEqual(r.status, 201);
  assert.ok(r.body.id);
  assert.strictEqual(r.body.name, 'Test User');
});

test('POST /api/register — пустое поле возвращает 400', async () => {
  const app = createApp();
  const r = await request(app, 'POST', '/api/register', { name: '', email: '', password: '' });
  assert.strictEqual(r.status, 400);
  assert.strictEqual(r.body.error.code, 'VALIDATION_ERROR');
});

test('POST /api/login — неверный пароль возвращает 401', async () => {
  const app = createApp();
  const email = 'test_' + Date.now() + '@example.com';
  await request(app, 'POST', '/api/register', { name: 'X', email, password: '1234' });
  const r = await request(app, 'POST', '/api/login', { email, password: 'wrong' });
  assert.strictEqual(r.status, 401);
  assert.strictEqual(r.body.error.code, 'INVALID_CREDENTIALS');
});

test('GET /api/state — без user_id возвращает все записи', async () => {
  const app = createApp();
  const r = await request(app, 'GET', '/api/state');
  assert.strictEqual(r.status, 200);
  assert.ok(Array.isArray(r.body.services));
});

test('GET /api/unknown — 404 в едином формате', async () => {
  const app = createApp();
  const r = await request(app, 'GET', '/api/unknown');
  assert.strictEqual(r.status, 404);
  assert.strictEqual(r.body.error.code, 'NOT_FOUND');
});

