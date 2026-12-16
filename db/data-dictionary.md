# Словарь данных MyClient

## Общие сведения

| Параметр | Значение |
|---|---|
| **СУБД** | SQLite |
| **Драйвер** | `node:sqlite` (`DatabaseSync`), встроенный в Node.js 24+ |
| **Файл БД** | `MyClient.sqlite` (в корне проекта) |
| **Нормальная форма** | 3НФ |
| **Строка подключения** | `sqlite:./MyClient.sqlite` (формируется из пути к файлу) |
| **Кодировка** | UTF-8 |

### Нормальная форма: 3НФ (обоснование)

- **1НФ** — все поля атомарны. Ранее поле `appointments.products_wanted`
  хранило JSON-массив, что нарушало 1НФ; в текущей схеме список товаров
  записи вынесен в промежуточную таблицу `appointment_products`
  (поле `products_wanted` сохранено только для обратной совместимости
  со старой версией приложения и не используется как источник истины).
- **2НФ** — все неключевые атрибуты зависят от всего первичного ключа.
  В таблицах с составным ключом (`appointment_services`,
  `appointment_products`) нет неключевых атрибутов, зависящих от части
  ключа (в `appointment_products` поле `quantity` зависит от пары
  «запись + товар» целиком).
- **3НФ** — нет транзитивных зависимостей. Например, имя мастера
  хранится в `masters` и не дублируется в `appointments` (там только
  `master_id`); цена услуги хранится в `services` и не дублируется
  в `appointments` или `appointment_services`.

---

## Таблицы и связи

### Карта связей

```
users 1 ──── N services
users 1 ──── N masters
users 1 ──── N products
users 1 ──── N slots
users 1 ──── N clients
users 1 ──── N appointments
business 1 ─ 1 users
masters 1 ── N slots
masters 1 ── N appointments
services 1 ─ N appointments (через service_id)
slots 1 ──── N appointments
clients 1 ── N appointments

appointments N ──── N services   через appointment_services
appointments N ──── N products   через appointment_products
```

---

## 1. `users` — мастер/администратор

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, NOT NULL | UUID пользователя |
| `name` | TEXT | NOT NULL | Полное имя мастера |
| `email` | TEXT | NOT NULL, UNIQUE | Email для входа |
| `password` | TEXT | NOT NULL | Пароль (хранится как есть, демо) |
| `created_at` | TEXT | NOT NULL | ISO-дата создания аккаунта |

**Индексы:** `idx_users_email` (он же уникальный).

**Связи:** `business.user_id`, `services.user_id`, `masters.user_id`,
`products.user_id`, `slots.user_id`, `clients.user_id`,
`appointments.user_id` → `users.id` (1:N).

---

## 2. `business` — профиль бизнеса (singleton)

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY, CHECK (id = 1) | Всегда 1 |
| `user_id` | TEXT | FK → users(id), ON DELETE SET NULL | Владелец (текущий) |
| `name` | TEXT | NOT NULL, DEFAULT '' | Название бизнеса |
| `address` | TEXT | NOT NULL, DEFAULT '' | Адрес |
| `cover` | TEXT | NOT NULL, DEFAULT '' | Обложка (base64 или путь) |

**Связи:** `business.user_id` → `users.id`.

---

## 3. `services` — услуги

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, NOT NULL | UUID услуги |
| `user_id` | TEXT | FK → users(id), ON DELETE CASCADE | Владелец |
| `name` | TEXT | NOT NULL | Название (например, «Мужская стрижка») |
| `description` | TEXT | NOT NULL, DEFAULT '' | Описание |
| `duration` | INTEGER | NOT NULL, DEFAULT 30, CHECK (duration > 0) | Длительность в минутах |
| `price` | REAL | NOT NULL, DEFAULT 0, CHECK (price >= 0) | Цена в рублях |
| `active` | INTEGER | NOT NULL, DEFAULT 1, CHECK (active IN (0,1)) | Активна ли услуга |

**Индексы:** `idx_services_owner`.

---

## 4. `masters` — мастера

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, NOT NULL | UUID мастера |
| `user_id` | TEXT | FK → users(id), ON DELETE CASCADE | Владелец |
| `name` | TEXT | NOT NULL | Имя мастера |
| `role` | TEXT | NOT NULL, DEFAULT '' | Должность (Барбер, Парикмахер) |
| `color` | TEXT | NOT NULL, DEFAULT '#fb7185' | Цвет метки в UI |
| `bio` | TEXT | NOT NULL, DEFAULT '' | О себе |
| `photo` | TEXT | NOT NULL, DEFAULT '' | Фото (base64 или путь) |
| `active` | INTEGER | NOT NULL, DEFAULT 1, CHECK (active IN (0,1)) | Активен ли |

**Индексы:** `idx_masters_owner`.

---

## 5. `products` — товары

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, NOT NULL | UUID товара |
| `user_id` | TEXT | FK → users(id), ON DELETE CASCADE | Владелец |
| `name` | TEXT | NOT NULL | Название |
| `price` | REAL | NOT NULL, DEFAULT 0, CHECK (price >= 0) | Цена |
| `stock` | INTEGER | NOT NULL, DEFAULT 0, CHECK (stock >= 0) | Остаток на складе |
| `photo` | TEXT | NOT NULL, DEFAULT '' | Фото |
| `active` | INTEGER | NOT NULL, DEFAULT 1, CHECK (active IN (0,1)) | Активен ли |

**Индексы:** `idx_products_owner`.

---

## 6. `slots` — слоты времени

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, NOT NULL | UUID слота |
| `user_id` | TEXT | FK → users(id), ON DELETE CASCADE | Владелец |
| `master_id` | TEXT | FK → masters(id), ON DELETE CASCADE | Мастер слота |
| `date` | TEXT | NOT NULL | Дата в формате YYYY-MM-DD |
| `time` | TEXT | NOT NULL | Время в формате HH:MM |
| `booked` | INTEGER | NOT NULL, DEFAULT 0, CHECK (booked IN (0,1)) | Занят ли слот |

**Индексы:** `idx_slots_owner`, `idx_slots_master`, `idx_slots_date`.

---

## 7. `clients` — клиенты

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, NOT NULL | UUID клиента |
| `user_id` | TEXT | FK → users(id), ON DELETE CASCADE | Владелец-мастер |
| `name` | TEXT | NOT NULL | Имя клиента |
| `phone` | TEXT | NOT NULL, DEFAULT '' | Телефон как введён |
| `email` | TEXT | NOT NULL, DEFAULT '' | Email |
| `created_at` | TEXT | NOT NULL | Дата создания карточки |
| `phone_key` | TEXT | NOT NULL, DEFAULT '' | Нормализованный телефон (только цифры) |
| `email_key` | TEXT | NOT NULL, DEFAULT '' | Email в нижнем регистре |

**Индексы:** `idx_clients_owner_phone`, `idx_clients_owner_email`.

`phone_key` и `email_key` — служебные поля для дедупликации клиентов
при поиске по телефону или email.

---

## 8. `appointments` — записи клиентов

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, NOT NULL | UUID записи |
| `user_id` | TEXT | FK → users(id), ON DELETE CASCADE | Владелец-мастер |
| `slot_id` | TEXT | FK → slots(id), ON DELETE SET NULL | Слот времени |
| `service_id` | TEXT | FK → services(id), ON DELETE SET NULL | Основная услуга (для совместимости) |
| `master_id` | TEXT | FK → masters(id), ON DELETE SET NULL | Мастер |
| `date` | TEXT | NOT NULL | Дата визита |
| `time` | TEXT | NOT NULL | Время визита |
| `client_name` | TEXT | NOT NULL | Имя клиента (снимок) |
| `client_phone` | TEXT | NOT NULL, DEFAULT '' | Телефон (снимок) |
| `client_email` | TEXT | NOT NULL, DEFAULT '' | Email (снимок) |
| `status` | TEXT | NOT NULL, DEFAULT 'new', CHECK (status IN ('new','confirmed','done','canceled')) | Статус записи |
| `products_wanted` | TEXT | (nullable) | Устаревшее поле JSON-массива товаров; канонический источник — `appointment_products` |
| `created_at` | TEXT | NOT NULL | Дата создания записи |
| `client_id` | TEXT | FK → clients(id), ON DELETE SET NULL | Связь с карточкой клиента |

**Индексы:** `idx_appointments_owner`, `idx_appointments_client`, `idx_appointments_date`.

---

## 9. `appointment_services` — M:N (записи ↔ услуги)

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `appointment_id` | TEXT | NOT NULL, FK → appointments(id), ON DELETE CASCADE | Запись |
| `service_id` | TEXT | NOT NULL, FK → services(id), ON DELETE CASCADE | Услуга |

**Первичный ключ:** составной `(appointment_id, service_id)`.

**Индексы:** `idx_appt_services_appt`, `idx_appt_services_service`,
а также первичный ключ.

**Семантика:** одна запись может включать несколько услуг,
одна услуга может относиться к разным записям (классическая M:N).

---

## 10. `appointment_products` — M:N (записи ↔ товары)

| Поле | Тип | Ограничения | Описание |
|---|---|---|---|
| `appointment_id` | TEXT | NOT NULL, FK → appointments(id), ON DELETE CASCADE | Запись |
| `product_id` | TEXT | NOT NULL, FK → products(id), ON DELETE CASCADE | Товар |
| `quantity` | INTEGER | NOT NULL, DEFAULT 1, CHECK (quantity > 0) | Количество товара в записи |

**Первичный ключ:** составной `(appointment_id, product_id)`.

**Индексы:** `idx_appt_products_appt`, `idx_appt_products_product`,
а также первичный ключ.

**Семантика:** одна запись может включать несколько товаров
(с количеством), один товар может относиться к разным записям.

---

## Сводка по ограничениям целостности

| Тип ограничения | Где применяется |
|---|---|
| `PRIMARY KEY` (одиночный) | users, business, services, masters, products, slots, clients, appointments |
| `PRIMARY KEY` (составной) | appointment_services, appointment_products |
| `NOT NULL` | все обязательные поля во всех таблицах |
| `UNIQUE` | users.email |
| `CHECK` | business.id = 1; duration > 0; price >= 0; stock >= 0; active IN (0,1); booked IN (0,1); status IN ('new','confirmed','done','canceled'); quantity > 0 |
| `REFERENCES (FK)` | 17 внешних ключей на пользователей, мастеров, услуги, слоты, клиентов, записи |
| `ON DELETE CASCADE` | все FK для дочерних таблиц (services, masters, products, slots, clients, appointments, appointment_services, appointment_products) |
| `ON DELETE SET NULL` | FK на ссылочные поля в appointments и business |
| `INDEX` | 14 индексов на внешние ключи и часто запрашиваемые поля |

