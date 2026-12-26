# VOLTEX Electrical Solutions

> Пошаговая инструкция для Windows (PowerShell): [docs/ZAPUSK.md](docs/ZAPUSK.md).

Корпоративный сайт электрокомпании с формой заявки и защищённой админкой. Интерфейс сайта и админки — на русском языке.

- **client/** — сайт и админка: React + Vite + Tailwind + React Router
- **server/** — REST API `/api/v1`: Node.js + Express + Prisma + PostgreSQL, JWT, zod
- **docs/** — архитектура и скриншоты

## Требования

- Node.js 20+ и npm
- PostgreSQL 14+ (локально или в Docker)

## Быстрый запуск (локально)

### 1. База данных

Самый простой вариант — PostgreSQL в Docker. Команды ниже написаны для Windows PowerShell и macOS/Linux; многострочных команд с `\` здесь нет.

Команда в одну строку (подходит для PowerShell и cmd; Docker Desktop должен быть запущен):

```powershell
docker run -d --name voltex-pg -p 5432:5432 -e POSTGRES_USER=voltex -e POSTGRES_PASSWORD=change_me_db_password -e POSTGRES_DB=voltex postgres:16
```

Или установите PostgreSQL локально и создайте пользователя `voltex` и базу `voltex` с тем же паролем.

### 2. Сервер (API)

```bash
cd server
cp .env.example .env        # затем откройте .env и задайте JWT_SECRET и ADMIN_PASSWORD
npm install
npx prisma migrate deploy   # создание таблиц
npm run db:seed             # администратор из ADMIN_EMAIL / ADMIN_PASSWORD (услуги добавятся сами при запуске)
npm run dev                 # API на http://localhost:4000
```

Проверка: откройте http://localhost:4000/health — сервер должен ответить JSON-статусом (код 200, если база доступна).

### 3. Клиент (сайт и админка)

В другом терминале:

```bash
cd client
npm install
npm run dev                 # сайт на http://localhost:5180
```

Vite проксирует `/api` и `/uploads` на API (порт 4000), отдельная настройка не нужна.

### Обновление русского текста в уже заполненной базе

Если база была заполнена раньше (с английскими отзывами), очистите отзывы и повторите сид. Услуги и проекты сид обновляет сам:

```powershell
docker exec voltex-db psql -U voltex -d voltex -c "DELETE FROM reviews;"
npm run db:seed
```

## Услуги, проекты и отзывы

При каждом запуске API проверяет, пуста ли таблица услуг. Если пуста, автоматически добавляются услуги, проекты и отзывы из `server/src/data/seedContent.js`. Если услуги уже есть, ничего не перезаписывается, поэтому изменения администратора сохраняются. Команда `npm run db:seed` больше не нужна для услуг.

## Роли и вход

| Роль | Что может |
|---|---|
| Пользователь (USER) | Регистрируется сам на `/register`, видит свои заявки и статусы в личном кабинете `/account`. |
| Модератор (MODERATOR) | Вход в админку: заявки (просмотр, статус) и отзывы (публикация, правка, удаление). |
| Администратор (ADMIN) | Всё: услуги, проекты, загрузка изображений, удаление заявок, управление пользователями и ролями. |

- Вход для всех: http://localhost:5180/login (ссылка «Войти» в шапке).
- Первого администратора создаёт `npm run db:seed` из `ADMIN_EMAIL` и `ADMIN_PASSWORD`.
- Модераторов и администраторов добавляет администратор в разделе «Пользователи» админки (кнопка «Добавить сотрудника»). Роль меняется там же; свою роль изменить нельзя.
- Саму регистрацию роль не выбирает: новый аккаунт всегда получает роль «Пользователь».

Обновление базы до версии с ролями: после `git pull` (или распаковки нового архива) выполните в папке `server`:

```powershell
npx prisma migrate deploy
```

## Анимации и 3D

- Фоновое поле частиц на всех страницах (`client/src/components/ui/SparkField.jsx`).
- Анимации входа на главной и переходы витрины — библиотека Anime.js.
- Витрина оборудования на главной — 3D-модели щитка, блока питания, зарядной станции и электромобиля на Three.js. Модели построены из примитивов в коде (`client/src/components/three/buildModels.js`), внешних файлов нет. Three.js загружается отдельно, только когда блок появляется на странице.
- При включённом режиме «уменьшение движения» в системе анимации и вращение отключаются.

## Адреса

| Что | Адрес |
|---|---|
| Сайт | http://localhost:5180 |
| Вход (клиенты и сотрудники) | http://localhost:5180/login |
| Регистрация | http://localhost:5180/register |
| Личный кабинет | http://localhost:5180/account |
| Админка | http://localhost:5180/admin |
| API | http://localhost:4000/api/v1 |

Вход администратора: `ADMIN_EMAIL` и `ADMIN_PASSWORD` из `server/.env`.

## Тесты

```bash
cd server
# нужна отдельная база voltex_test; её URL задаётся в тестовом окружении (см. tests/setup/testEnv.js)
npm test
npm run lint

cd ../client
npm run lint
npm run build
```

## Структура серверного кода

Маршруты (`routes/`) → контроллеры (`controllers/`, HTTP) → сервисы (`services/`, бизнес-логика) → репозитории (`repositories/`, Prisma). Валидация входа — `validators/` (zod).

## Известные ограничения

- Docker Compose для всего стека (db, api, web/nginx) ещё не добавлен — запуск описан выше.
- Контакты и реквизиты в футере — placeholder, их нужно заменить на реальные (`client/src/data/siteContent.js`).
- Загруженные изображения хранятся в `server/uploads/` и не входят в архив проекта.
