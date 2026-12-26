# VOLTEX Electrical Solutions — Анализ и архитектура

Статус: **Этап 1 завершён** (анализ референса, выбор стека, проектирование, структура каталогов).
Реализация начнётся с Этапа 2 после подтверждения плана.

---

## 1. Анализ референса

Файл: `uploads/Brighter Tomorrow_ Electrician website design idea, Dark, one glow.jpg` (лендинг, 736×1104).

### 1.1 Композиция главной страницы (сверху вниз)

| # | Блок | Ключевые элементы | Заметки для реализации |
|---|------|-------------------|------------------------|
| 1 | Header | Логотип с молнией + «VOLTEX / Electrical Solutions», меню: Home, Services, Portfolio, About, Reviews, Areas, Contact, Blog; справа кнопка **Get a Quote** (контурная, оранжевая) | Тонкая линия снизу, полупрозрачный фон с blur |
| 2 | Hero | Слева: мелкая метка `DOMESTIC / COMMERCIAL / INDUSTRIAL`, заголовок в 3 строки («Powering» / «a Brighter» (оранж.) / «Tomorrow»), описание, кнопки **Get a Free Quote** (заливка) и **Call Us** (ссылка с иконкой), ряд бейджей: NICEIC Registered, Fully Insured, 5★ Rated, UK Wide. Справа: крупная лампа накаливания с оранжевым неоновым контуром, чёрный патрон, оранжевый провод сверху, большое мягкое свечение; по правому краю вертикальная подпись `IDEAS · POWER · PEOPLE` и счётчик | Лампа — центральный визуальный объект. Фон — глубокий чёрный с водяным знаком «POWER» |
| 3 | Services | Заголовок «Complete Electrical Solutions», справа мелкий текст и ссылка «View all services»; 6 иконок в ряд с подписями | Иконки тонкие, оранжевые (дом, здание, шлем, молния, солнечная панель, инструменты) |
| 4 | Emergency | Контрастная плашка с тёмно-серым фоном и границей: иконка маячка, метка `24/7 EMERGENCY ELECTRICIAN`, «Need urgent help?», текст, справа кнопка **Call Now — 24/7**, под ней 3 подписи | Единственный блок с более светлой подложкой |
| 5 | Recent Projects | Заголовок, ссылка «View full portfolio», 4 фото разного размера (кухня, щиток, дом вечером, наружная подсветка / зарядка EV) | Фото тёплые, с оранжевой подсветкой |
| 6 | How We Work | 4 шага `01–04` с иконками (чат, документ, шестерня, щит), подписи и краткие описания | Линия-соединитель между шагами |
| 7 | About Us | Метка `ABOUT US`, заголовок «Trusted Electricians», счётчик «10+» | Ниже обрезано в референсе — блок продолжается |

### 1.2 Визуальный язык
- **Палитра (из ТЗ):** фон `#050909`, доп. фон `#0B1111`, акцент `#FF6A24`, свечение `#FF4818`, текст `#F5F1E9`, второстепенный `#929795`.
- **Типографика:** serif-заголовки (крупные, «элегантные», светлые) + sans-serif для текста. Метки — мелкие капсом с разрядкой (letter-spacing ~0.2em).
- **Декор:** тонкие 1px-разделители `rgba(255,255,255,.08)`, мягкие оранжевые glow через `box-shadow` / `filter: drop-shadow`, фоновые водяные знаки.
- **Анимации:** появление блоков при скролле (IntersectionObserver), hover-подсветка иконок, пульсация glow у лампы и кнопки 24/7.

### 1.3 Что нужно уточнить / допущения
- Фото проектов в референсе — иллюстративные. В проекте нужны **собственные реалистичные изображения**. На этапе 3 будут использованы сгенерированные изображения (либо подбор через поиск) и загрузка через админку. Копировать фрагменты референса **не будем**.
- Лампа в hero будет реализована **SVG + CSS-свечением** (масштабируемо, без растровых ассетов), с возможностью заменить на фото.
- Контактные данные (телефон, email, адрес, соцсети) и реквизиты — **placeholder в конфиге** (`.env` / `site.config`), помечены как тестовые. Реальные данные компании потребуются перед продакшеном.
- Блоки **Areas, Blog, Reviews, Portfolio-страницы** — пункты меню из референса; Blog и Areas реализуются минимально (список городов и простая страница статей из БД) чтобы не было «мёртвых» ссылок.

---

## 2. Выбор технологий (с обоснованием)

### 2.1 Frontend-сборщик
| Вариант | Плюсы | Минусы | Решение |
|---|---|---|---|
| Create React App | Знакома | Deprecated, медленная сборка | ✗ |
| Next.js | SSR, SEO | Избыточно для SPA + отдельного Express API; требует своей серверной модели | ✗ |
| **Vite + React + JS** | Быстрая сборка, простая конфигурация, прокси на API в dev | Нет SSR (для SEO не критично для админки; публичные страницы — приемлемо) | ✅ |

### 2.2 Стили
| Вариант | Решение |
|---|---|
| CSS Modules | ✗ — много дублирования токенов |
| **Tailwind CSS** с токенами цветов в `tailwind.config` + собственные CSS-классы для glow/анимаций | ✅ |

### 2.3 Работа с сервером на frontend
| Вариант | Решение |
|---|---|
| Redux Toolkit | ✗ — избыточно |
| React Query (TanStack) | Хорошо для кэша и повторов, но добавляет зависимость | Опционально |
| **Собственный `apiClient` (fetch) + хуки `useFetch`/`useMutation`** | ✅ — минимум зависимостей, единая обработка ошибок и JWT |

### 2.4 Backend
- **Express.js** + REST API, версионирование `/api/v1`.
- **Валидация:** `zod` — схемы на сервере (единые с типами-описаниями). Альтернативы (`express-validator`, `joi`) — менее строгая типизация схем.
- **Аутентификация:** JWT (`jsonwebtoken`) в `Authorization: Bearer`; пароли `bcryptjs`. Альтернатива — сессии в cookie + Redis. Для SPA + Docker выбран JWT (без внешнего хранилища), с коротким сроком жизни access-токена (15 мин) и ролью в payload, которую **всегда перепроверяем в БД** на middleware.
- **Безопасность:** `helmet`, `cors` (whitelist из env), `express-rate-limit` (особенно на `/auth/login` и `/requests`), лимит размера JSON, `multer` с фильтром MIME и лимитом размера для загрузок.
- **Логи:** `pino` / `pino-http` с request-id.
- **Централизованная обработка ошибок:** класс `AppError` + единый error middleware (коды `400/401/403/404/409/422/429/500`), без утечки стека в production.

### 2.5 База данных и ORM
| Вариант | Решение |
|---|---|
| `pg` напрямую (raw SQL) | Гибко, но больше кода для миграций и типов |
| Sequelize | Устаревший API, слабая типизация |
| TypeORM | Сложнее в поддержке |
| **Prisma ORM + PostgreSQL** | Миграции из схемы, строгие типы, удобные фильтры/пагинация | ✅ |

### 2.6 Загрузка изображений
| Вариант | Решение |
|---|---|
| S3 / облако | Нужны внешние ключи — не подходит для автономного запуска |
| **Локальный диск + Docker volume** (`/uploads`), отдача через Express static с ограничением типов | ✅ (с возможностью замены на S3 через слой `storage` ) |

### 2.7 Инфраструктура
- **Docker Compose** сервисы: `db` (postgres:16-alpine), `api` (Node 20, миграции при старте), `web` (сборка Vite → nginx, проксирует `/api` и `/uploads` на `api`).
- Конфигурация через `.env` + `.env.example`.
- Healthcheck у `db`; `api` стартует после готовности БД.

### 2.8 Тестирование
- Backend: `vitest` + `supertest` (контроллеры/эндпоинты, сервисы с моками репозиториев).
- Frontend: `vitest` + `@testing-library/react` (форма заявки, валидация).
- Ручной e2e-сценарий описывается в README.

---

## 3. Архитектура приложения

### 3.1 Слои backend (направление зависимостей — сверху вниз)

```
HTTP (routes) → middleware (auth, validate, rateLimit, upload)
      ↓
controllers   — разбор req/res, без бизнес-логики
      ↓
services      — бизнес-логика (заявки, статусы, auth, статистика)
      ↓
repositories  — единственное место, где используется Prisma
      ↓
PostgreSQL
```

Дополнительно: `errors/` (AppError), `config/` (env с валидацией zod, prisma client), `utils/` (logger, pagination, slugify).

### 3.2 Сущности данных (Prisma)

- **User** — admin: `id, email (unique), passwordHash, name, role, createdAt`.
- **Service** — `id, slug (unique), title, shortDescription, description, icon, order, isPublished, createdAt, updatedAt`.
- **Project** (портфолио) — `id, slug, title, category, description, location, completedAt, coverImage, images[], isPublished, order, createdAt, updatedAt`.
- **Review** — `id, authorName, city, rating (1–5), text, isPublished, publishedAt, createdAt`.
- **ServiceRequest** (заявка) — `id, reference (человекочитаемый номер VX-YYYYMMDD-XXXX), clientName, email, phone, serviceType (enum → serviceId), address, description, preferredDate, consentGiven, consentAt, status (NEW | IN_PROGRESS | COMPLETED | CANCELLED), ipAddress, userAgent, createdAt, updatedAt`.
- Индексы: `status`, `createdAt`, `serviceId`, `email`; полнотекстовый поиск по `clientName/email/phone/address` через `ILIKE`.

### 3.3 REST API (v1)

| Метод | Путь | Доступ | Назначение |
|---|---|---|---|
| POST | `/api/v1/auth/login` | public (rate-limit) | Вход администратора → JWT |
| GET | `/api/v1/auth/me` | admin | Текущий пользователь |
| GET | `/api/v1/services` | public | Список услуг |
| GET/POST/PUT/DELETE | `/api/v1/admin/services[/:id]` | admin | CRUD услуг |
| GET | `/api/v1/projects` | public | Портфолио (пагинация) |
| GET | `/api/v1/projects/:slug` | public | Страница проекта |
| GET/POST/PUT/DELETE | `/api/v1/admin/projects[/:id]` | admin | CRUD портфолио |
| GET | `/api/v1/reviews` | public | Опубликованные отзывы |
| GET/POST/PUT/DELETE | `/api/v1/admin/reviews[/:id]` | admin | CRUD отзывов |
| POST | `/api/v1/requests` | public (rate-limit) | Отправка заявки |
| GET | `/api/v1/admin/requests` | admin | Список с поиском, фильтром статуса, сортировкой, пагинацией |
| GET | `/api/v1/admin/requests/:id` | admin | Детали заявки |
| PATCH | `/api/v1/admin/requests/:id/status` | admin | Смена статуса |
| DELETE | `/api/v1/admin/requests/:id` | admin | Удаление |
| GET | `/api/v1/admin/stats` | admin | Dashboard: счётчики по статусам, за 7/30 дней, по услугам |
| POST | `/api/v1/admin/uploads` | admin | Загрузка изображения (multer, jpg/png/webp, ≤ 5 МБ) |
| GET | `/health` | public | Healthcheck |

Формат ответов: `{ data, meta? }` для успеха; `{ error: { code, message, details? } }` для ошибок.

### 3.4 Frontend

- **Маршруты (React Router):** `/` (Home), `/services`, `/portfolio`, `/portfolio/:slug`, `/about`, `/reviews`, `/areas`, `/blog`, `/contact`, `/quote` (форма заявки), `/admin/login`, `/admin` (dashboard), `/admin/requests`, `/admin/services`, `/admin/projects`, `/admin/reviews`, `*` → 404.
- **Защищённые маршруты:** `RequireAdmin` (проверка токена + `GET /auth/me`), редирект на логин.
- **Компоненты:** `layout/` (Header с адаптивным меню, Footer), `home/` (Hero с лампой, ServicesRow, EmergencyBanner, ProjectsGallery, HowWeWork, AboutTeaser), `ui/` (Button, Card, Badge, Modal, Lightbox, Toast, Pagination, Spinner, Input, Select, Textarea), `admin/` (DataTable, StatusBadge, Filters, ImageUploader), `contact/` (QuoteForm).
- **Уведомления:** `ToastContext` (успех / ошибка).
- **Слой API:** `services/apiClient.js` (базовый URL, JWT, разбор ошибок), `services/*Api.js` по сущностям.
- **Хуки:** `useFetch`, `useMutation`, `useAuth`, `useDebounce`, `useInView` (анимации).
- **Адаптивность:** breakpoints `sm 640 / md 768 / lg 1024 / xl 1280`; на mobile — бургер-меню с закрытием по Esc и по переходу, hero складывается в колонку, лампа уменьшается и уходит за текст.

### 3.5 Поток заявки (сквозной)
1. **Frontend:** валидация полей (обязательность, формат email/телефона UK, длина, чекбокс согласия) → кнопка блокируется, показываются ошибки под полями.
2. **Backend:** повторная валидация zod (тип услуги — только из активных `Service`, дата не в прошлом, honeypot-поле, rate-limit).
3. **Сервис:** генерация `reference`, сохранение `consentAt`, IP/UA.
4. **PostgreSQL:** транзакция-вставка.
5. **Ответ:** `201 { data: { reference, status } }` → на фронте успешный toast + экран «Спасибо, номер заявки VX-…».
6. **Ошибки:** 422 — подсветка полей; 429 — «слишком много попыток»; 5xx — общий toast с возможностью повтора, данные формы сохраняются.

---

## 4. Структура проекта

```
voltex/
├── docs/
│   └── ARCHITECTURE.md              ← этот документ
├── client/                          ← Frontend (Vite + React + JS + Tailwind)
│   ├── public/images/               ← статичные изображения
│   └── src/
│       ├── components/
│       │   ├── layout/              ← Header, Footer, MobileMenu
│       │   ├── home/                ← Hero, ServicesRow, EmergencyBanner, ...
│       │   ├── services/
│       │   ├── portfolio/           ← ProjectCard, Lightbox
│       │   ├── reviews/
│       │   ├── contact/             ← QuoteForm
│       │   ├── ui/                  ← Button, Card, Modal, Toast, Pagination ...
│       │   └── admin/               ← DataTable, StatusBadge, ImageUploader ...
│       ├── pages/                   ← Home, Services, Portfolio, ProjectDetails, About, Reviews, Areas, Blog, Contact, Quote, NotFound
│       │   └── admin/               ← Login, Dashboard, Requests, Services, Projects, Reviews
│       ├── hooks/                   ← useFetch, useMutation, useAuth, useInView
│       ├── services/                ← apiClient.js, authApi.js, requestsApi.js ...
│       ├── context/                 ← AuthContext, ToastContext
│       ├── routes/                  ← AppRoutes, RequireAdmin
│       ├── styles/                  ← index.css (токены, glow, анимации)
│       ├── utils/                   ← validators.js, formatters.js
│       ├── App.jsx
│       └── main.jsx
├── server/                          ← Backend (Express + Prisma)
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js                  ← (создаётся на Этапе 5)
│   ├── uploads/                     ← загруженные изображения (volume)
│   └── src/
│       ├── config/                  ← env.js (zod), prisma.js, cors.js
│       ├── routes/                  ← index.js, auth.routes.js, services.routes.js, ...
│       ├── controllers/             ← обработчики HTTP
│       ├── services/                ← бизнес-логика
│       ├── repositories/            ← доступ к данным (Prisma)
│       ├── middleware/              ← auth, requireRole, validate, errorHandler, notFound, rateLimit, upload
│       ├── validators/              ← zod-схемы запросов
│       ├── errors/                  ← AppError и наследники
│       ├── utils/                   ← logger, pagination, reference-generator
│       ├── scripts/                 ← createAdmin.js
│       ├── app.js                   ← сборка Express-приложения (тестируемо)
│       └── server.js                ← запуск HTTP-сервера
├── docker/
│   ├── client.Dockerfile
│   ├── server.Dockerfile
│   └── nginx.conf
├── docker-compose.yml
├── .env.example
└── README.md                        ← (финализируется на Этапе 10)
```

---

## 5. План работ (по этапам из ТЗ)

| Этап | Содержание | Критерий готовности |
|---|---|---|
| 1 | Анализ референса, архитектура, стек | ✅ Этот документ |
| 2 | Структура каталогов, `package.json` обоих проектов, ESLint/Prettier, `.env.example` | `npm install` и `npm run dev` / `npm start` запускаются |
| 3 | Frontend: токены дизайна, Header, Hero с лампой, Services, Emergency, Projects, How We Work, About, Reviews, Contact, Footer; адаптив; анимации | Визуальное сходство с референсом; нет ошибок в консоли |
| 4 | Backend: app/server, env, error handling, zod-валидация, роуты публичного API и заявок (без БД — временно через repository-интерфейс) | Эндпоинты отвечают, валидация работает |
| 5 | PostgreSQL + Prisma: schema, миграции, seed (услуги, 4 проекта, отзывы, админ из env) | Данные сохраняются в БД, миграции проходят |
| 6 | Админка: login (JWT), dashboard, заявки (поиск, фильтры, сортировка, пагинация, статусы, удаление), CRUD услуг/проектов/отзывов, загрузка изображений | Права проверяются на backend, 401/403 корректны |
| 7 | Интеграция: форма заявки end-to-end, toast, обработка ошибок, React Router | Полный сценарий «заявка → БД → админка» работает |
| 8 | Тесты backend (vitest + supertest), frontend (форма, валидация), ручной smoke-тест | Тесты зелёные |
| 9 | Исправление найденных ошибок, проверка консоли браузера и адаптива | Нет ошибок в консоли, нет багов в сценариях |
| 10 | Dockerfile’ы, docker-compose (db, api, web), nginx, README, `.env.example` | `docker compose up --build` поднимает весь стек |

---

## 6. Принятые решения (сводка)

1. **Vite + React (JS)** вместо CRA/Next — быстрее, проще, без лишнего SSR.
2. **Prisma** вместо raw SQL/Sequelize — миграции и типобезопасность запросов.
3. **zod** для валидации — единый источник правил на сервере; на фронте используются те же правила (дублируются в `utils/validators.js`).
4. **JWT (Bearer) + проверка роли в БД** — stateless, но без доверия к устаревшему токену.
5. **Локальное хранилище файлов** с абстракцией `storage` — работает в Docker без внешних сервисов.
6. **Слои controller → service → repository** — бизнес-логика тестируется без HTTP и без БД.
7. **Конфигурация только через env** с валидацией при старте — приложение не запускается с неверными настройками.

---

## 7. Вопросы к заказчику (не блокируют Этап 2)

1. Реальные контакты (телефон, email, адрес, соцсети) и юридические данные для footer — использовать placeholder?
2. Требуется ли многоязычность (EN/RU)? По умолчанию — только English (как в референсе).
3. Нужна ли интеграция с e-mail-рассылкой уведомлений о новых заявках (SMTP)? По умолчанию — не реализуем, заявки видны в админке.
4. Администратор: один пользователь, создаваемый скриптом `createAdmin` из env-переменных — достаточно?
