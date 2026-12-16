# База данных MyClient — доступ из приложения

## 1. Конфигурация подключения

| Параметр | Значение |
|---|---|
| **СУБД** | SQLite |
| **Драйвер** | `node:sqlite` (`DatabaseSync`), встроен в Node.js 24+ |
| **Файл БД** | `MyClient.sqlite` (в корне проекта) |
| **Строка подключения** | формируется из пути к файлу: `new DatabaseSync(path.join(__dirname, 'MyClient.sqlite'))` |
| **PRAGMA** | `foreign_keys = ON`, `busy_timeout = 5000` |
| **Зависимости** | `express` (для HTTP-сервера); другие npm-пакеты не требуются |

Файл конфигурации — `db.js` (первая строка инициализации):

```js
const { DatabaseSync } = require('node:sqlite');
const sqlitePath = path.join(__dirname, 'MyClient.sqlite');
const db = new DatabaseSync(sqlitePath);
db.exec('PRAGMA busy_timeout = 5000');
db.exec('PRAGMA foreign_keys = ON');
```

## 2. Архитектура доступа к данным

Доступ разделён на два слоя:

1. **`db.js` — Data Access Layer (DAL).**
   Открывает соединение, создаёт схему, выполняет миграции
   (через `PRAGMA user_version`), готовит параметризованные
   SQL-запросы и экспортирует коллекцию `queries` с готовыми
   CRUD-методами (`getUserByEmail`, `addService`, `deleteMaster`,
   `addAppointment`, `updateStatus`, …).

2. **`orm.js` — ORM-слой (Object-Relational Mapping).**
   Реализует паттерн **Repository**: каждая сущность представлена
   объектом-моделью с CRUD-методами (`findAll`, `findById`,
   `create`, `update`, `remove`). SQL скрыт внутри моделей;
   прикладной код работает только с объектами и массивами объектов.

Сервер `server.js` подключает ORM-слой:

```js
const { models, queries, uid, resetAll } = require('./orm');
```

`queries` реэкспортируется из `orm.js` для обратной совместимости,
поэтому весь существующий код `server.js` работает без изменений.

## 3. Модели ORM

`orm.js` экспортирует объект `models` со следующими моделями:

| Модель | Методы | Соответствующая таблица |
|---|---|---|
| `User` | `findByEmail(email)`, `findById(id)`, `create({name,email,password})` | `users` |
| `Business` | `get()`, `update({name,address,cover})` | `business` |
| `Service` | `findAll(ownerId?)`, `findById(id)`, `create(data)`, `remove(id)` | `services` |
| `Master` | `findAll(ownerId?)`, `findById(id)`, `create(data)`, `remove(id)` | `masters` |
| `Product` | `findAll(ownerId?)`, `findById(id)`, `create(data)`, `remove(id)` | `products` |
| `Slot` | `findAll(ownerId?)`, `findById(id)`, `create(data)`, `remove(id)`, `clearAll()`, `markBooked(id)` | `slots` |
| `Client` | `findAll(ownerId?)`, `findById(id)` | `clients` |
| `Appointment` | `findAll(ownerId?)`, `findById(id)`, `create(data)`, `updateStatus(id,status)`, `getServices(id)`, `getProducts(id)`, `setServices(id,ids)`, `setProducts(id,items)` | `appointments` + 2 M:N |
| `AppointmentService` | `findAll()`, `link(apptId, svcId)` | `appointment_services` |
| `AppointmentProduct` | `findAll()`, `link(apptId, prodId, qty)` | `appointment_products` |

## 4. Примеры CRUD-операций из кода приложения

### Создание услуги (Create)

```js
// server.js — POST /api/service
app.post('/api/service', (req, res) => {
  const id = uid();
  const { user_id, name, description, duration, price } = req.body;
  queries.addService.run(id, user_id || null, name, description || '',
                         duration || 30, price || 0, 1);
  res.json({ id, ...req.body });
});

// Эквивалент через ORM-модель:
const svc = models.Service.create({
  user_id, name, description, duration, price
});
// svc = { id, user_id, name, description, duration, price, active: 1 }
```

### Чтение списка услуг мастера (Read)

```js
// server.js — GET /api/state?user_id=...
const services = queries.getServices.all(uid);

// Через ORM:
const services = models.Service.findAll(user_id);
```

### Чтение услуги по ID (Read)

```js
const svc = models.Service.findById('svc-1');
// svc = { id, user_id, name, description, duration, price, active }
```

### Удаление мастера (Delete)

```js
// server.js — POST /api/master/delete
queries.deleteMaster.run(req.body.id);

// Через ORM:
models.Master.remove('mst-2');
```

### Создание записи с M:N-связями (Create + M:N)

```js
// server.js — POST /api/book
const id = uid();
queries.addAppointment.run(
  id, user_id, slot_id, service_id, master_id,
  date, time, client_name, client_phone, client_email,
  'new', JSON.stringify(products_wanted || [])
);
// addAppointment внутри транзакции:
//   1. создаёт клиента (если нового)
//   2. INSERT INTO appointments
//   3. помечает slot.booked = 1
//   4. INSERT OR IGNORE INTO appointment_services
//   5. INSERT OR IGNORE INTO appointment_products (для каждого товара)

// Через ORM:
const apt = models.Appointment.create({
  user_id, slot_id, service_id, master_id,
  date, time,
  client_name, client_phone, client_email,
  products_wanted
});
```

### Чтение M:N-связей записи

```js
const services = models.Appointment.getServices('apt-1');
// [{ id, user_id, name, ... }, ...]

const products = models.Appointment.getProducts('apt-1');
// [{ id, user_id, name, price, quantity }, ...]
```

### Обновление статуса записи (Update)

```js
// server.js — POST /api/status
queries.updateStatus.run(req.body.status, req.body.id);

// Через ORM:
models.Appointment.updateStatus('apt-1', 'done');
```

### Замена M:N-связей (Update через M:N)

```js
models.Appointment.setServices('apt-1', ['svc-1', 'svc-3']);
models.Appointment.setProducts('apt-1', [
  { product_id: 'prd-1', quantity: 2 },
  { product_id: 'prd-3', quantity: 1 }
]);
```

## 5. Миграции и схема

| Артефакт | Назначение |
|---|---|
| `db/schema.sql` | эталонная DDL-схема со всеми ограничениями |
| `db/migrations/0001_init.sql` | инициализация пустой БД |
| `db/migrations/0002_seed.sql` | тестовые данные для всех CRUD |
| `db/migrations/0003_add_m2m_tables.sql` | добавление M:N таблиц в существующую БД |
| `db/data-dictionary.md` | словарь данных: поля, типы, ограничения, связи |
| `db/crud-queries.sql` | параметризованные SQL CRUD-запросы |
| `db/er-diagram.dbml` | ER-диаграмма для dbdiagram.io |

### Логика миграций в коде

`db.js` хранит версию схемы в `PRAGMA user_version` и применяет
миграции автоматически при запуске сервера:

| Версия | Действие |
|---|---|
| 0 → 1 | Создание таблиц, импорт из старого `MyClient.json` (если есть) |
| 1 → 2 | Заполнение `appointments.client_id` (дедупликация клиентов) |
| 2 → 3 | Создание M:N таблиц `appointment_services`, `appointment_products` и заполнение их из существующих записей |

Все миграции идемпотентны (`CREATE TABLE IF NOT EXISTS`,
`INSERT OR IGNORE`) и не уничтожают данные.

## 6. Нормальная форма

**3НФ.** Обоснование — в `db/data-dictionary.md`.
Ключевые моменты:
- атомарность значений (после выноса `products_wanted` в M:N);
- отсутствие частичных зависимостей (в составных ключах);
- отсутствие транзитивных зависимостей (имя мастера — в `masters`,
  цена услуги — в `services`, не дублируются в `appointments`).