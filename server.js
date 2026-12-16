const express = require('express');
const path = require('path');
const { queries, uid, resetAll } = require('./orm');

// Middleware: единый формат ошибок и 404
const { errorHandler, notFound, ApiError } = require('./src/middleware/errors');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json({ limit: '15mb' }));
app.use((req, res, next) => {
  if(req.url.match(/\.(css|js|svg)$/)) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
});
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
app.use('/video', express.static(path.join(__dirname, 'public', 'video')));
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/register', (req, res, next) => {
  try {
    const { name, email, password, business_name } = req.body;
    if(!name || !email || !password) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Заполните имя, email и пароль');
    }
    const existing = queries.getUserByEmail.get(email);
    if(existing) {
      throw new ApiError(409, 'EMAIL_TAKEN', 'Пользователь с таким email уже существует');
    }
    const id = uid();
    queries.addUser.run(id, name, email, password);
    if (business_name) {
      queries.updateUserBusinessName.run(business_name, id);
    }
    res.status(201).json({ id, name, email });
  } catch (e) { next(e); }
});

app.post('/api/login', (req, res, next) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Введите email и пароль');
    }
    const user = queries.getUserByEmail.get(email);
    if(!user || user.password !== password) {
      throw new ApiError(401, 'INVALID_CREDENTIALS', 'Неверный email или пароль');
    }
    res.status(200).json({ id: user.id, name: user.name, email: user.email });
  } catch (e) { next(e); }
});

app.get('/api/state', (req, res) => {
  const uid = req.query.user_id || null;
  const b = queries.getBusiness.get();
  if(uid){
    const userBiz = queries.getUserBusinessName.get(uid);
    const bizName = (userBiz && userBiz.name) ? userBiz.name : (b.name || '');
    res.json({
      business: { name: bizName, address: b.address, cover: b.cover },
      services: queries.getServices.all(uid),
      masters: queries.getMasters.all(uid),
      products: queries.getProducts.all(uid),
      slots: queries.getSlots.all(uid),
      appointments: queries.getAppointments.all(uid)
    });
  }else{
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

app.post('/api/business', (req, res) => {
  const { name, address, cover, user_id } = req.body;
  if (user_id) {
    // Multi-tenant: обновить только название бизнеса этого мастера
    queries.updateUserBusinessName.run(name || '', user_id);
    // Также обновить общий address/cover в singleton (для публичной страницы)
    queries.updateBusiness.run(name || '', address || '', cover || '');
  } else {
    queries.updateBusiness.run(name || '', address || '', cover || '');
  }
  res.json({ ok: true });
});

app.post('/api/service', (req, res) => {
  const id = uid();
  const { user_id, name, description, duration, price } = req.body;
  queries.addService.run(id, user_id || null, name, description || '', duration || 30, price || 0, 1);
  res.json({ id, ...req.body });
});

app.post('/api/service/delete', (req, res) => {
  queries.deleteService.run(req.body.id);
  res.json({ ok: true });
});

app.post('/api/master', (req, res) => {
  const id = uid();
  const { user_id, name, role, color, bio, photo } = req.body;
  queries.addMaster.run(id, user_id || null, name, role || '', color || '#fb7185', bio || '', photo || '', 1);
  res.json({ id, ...req.body });
});

app.post('/api/master/delete', (req, res) => {
  queries.deleteMaster.run(req.body.id);
  res.json({ ok: true });
});

app.post('/api/master/update', (req, res) => {
  const { id, name, role, color, bio, photo } = req.body;
  if(!id || !name){ res.json({ error: 'Введите ID и имя мастера' }); return; }
  queries.updateMaster.run(name, role || '', color || '#fb7185', bio || '', photo || '', id);
  res.json({ ok: true });
});

app.post('/api/product', (req, res) => {
  const id = uid();
  const { user_id, name, price, stock, photo } = req.body;
  queries.addProduct.run(id, user_id || null, name, price || 0, stock || 0, photo || '', 1);
  res.json({ id, ...req.body });
});

app.post('/api/product/delete', (req, res) => {
  queries.deleteProduct.run(req.body.id);
  res.json({ ok: true });
});

app.post('/api/slot', (req, res) => {
  const id = uid();
  const { user_id, master_id, date, time } = req.body;
  queries.addSlot.run(id, user_id || null, master_id, date, time);
  res.json({ id, ...req.body });
});

app.post('/api/slots/clear', (req, res) => {
  queries.clearSlots.run();
  res.json({ ok: true });
});

app.post('/api/book', (req, res) => {
  const id = uid();
  const { user_id, slot_id, service_id, master_id, date, time, client_name, client_phone, client_email, products_wanted } = req.body;
  queries.addAppointment.run(id, user_id || null, slot_id, service_id, master_id, date, time, client_name, client_phone, client_email || '', 'new', JSON.stringify(products_wanted || []));
  res.json({ id, ...req.body });
});

app.post('/api/status', (req, res, next) => {
  try {
    const valid = ['new', 'confirmed', 'done', 'canceled'];
    if (!valid.includes(req.body.status)) {
      throw new ApiError(400, 'VALIDATION_ERROR',
        'Статус должен быть одним из: ' + valid.join(', '));
    }
    queries.updateStatus.run(req.body.status, req.body.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.post('/api/reset', (req, res) => {
  resetAll();
  res.json({ ok: true });
});

// 404 — единый формат
app.use(notFound);
// Обработчик ошибок — последний middleware
app.use(errorHandler);

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('===================================');
  console.log('        MyClient — запущен');
  console.log('===================================');
  console.log('');
  console.log('Компьютер:  http://localhost:' + PORT);
  console.log('');
  console.log('Не закрывайте это окно.');
  console.log('Остановка: Ctrl+C');
  console.log('');
});

