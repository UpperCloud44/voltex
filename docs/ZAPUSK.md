# Запуск проекта VOLTEX (Windows, PowerShell)

Инструкция для локального запуска: база данных в Docker, API на порту 4000, сайт и админка на порту 5180.

## 1. Что нужно установить

- **Node.js 20 или новее** (с npm). Проверка: `node -v`
- **Docker Desktop** — запустите его и дождитесь статуса «Engine running». Проверка: `docker -v`
- **Git** — по желанию, если будете работать с репозиторием.

## 2. Структура проекта

```
voltex\
├── client\        сайт и админка (React + Vite)
├── server\        API (Node.js + Express + Prisma)
│   ├── .env       настройки (создаётся из .env.example, в архиве уже есть)
│   └── uploads\   загруженные файлы
└── docs\          документация
```

## 3. База данных (один раз)

Откройте PowerShell и выполните одну команду:

```powershell
docker run -d --name voltex-pg -p 5434:5432 -e POSTGRES_USER=voltex -e POSTGRES_PASSWORD=voltex_dev -e POSTGRES_DB=voltex postgres:16
```

Проверка, что контейнер запущен:

```powershell
docker ps
```

В списке должна быть строка `voltex-pg` со статусом `Up` и портом `0.0.0.0:5434->5432`.

Если контейнер уже был создан раньше и остановлен, запустите его:

```powershell
docker start voltex-pg
```

## 4. Настройки сервера (`server\.env`)

Файл `server\.env` уже есть в архиве. Если его нет, создайте из шаблона:

```powershell
cd C:\Users\prudn\Downloads\voltex-project\voltex\server
Copy-Item .env.example .env
notepad .env
```

Строки, которые должны совпадать с контейнером из шага 3:

```
DATABASE_URL=postgresql://voltex:voltex_dev@localhost:5434/voltex?schema=public
```

Также задайте:

- `JWT_SECRET` — длинная случайная строка не короче 32 символов.
- `ADMIN_EMAIL` и `ADMIN_PASSWORD` — логин и пароль администратора. Пароль не короче 12 символов. Администратор создаётся при первом запуске сервера.

Файл `.env` нельзя передавать посторонним и загружать в открытый репозиторий.

## 5. Запуск API (первое окно PowerShell)

```powershell
cd C:\Users\prudn\Downloads\voltex-project\voltex\server
npm install
npx prisma migrate deploy
npm run dev
```

Что должно появиться в консоли: строка `VOLTEX API listening on port 4000`.

Проверка в браузере: http://localhost:4000/api/v1/services — должен вернуться JSON со списком услуг.

При первом запуске, если база пуста, автоматически добавятся услуги, проекты, отзывы и статьи блога.

## 6. Запуск сайта (второе окно PowerShell)

```powershell
cd C:\Users\prudn\Downloads\voltex-project\voltex\client
npm install
npm run dev
```

Откройте в браузере: **http://localhost:5180**

Админка: **http://localhost:5180/login** — войдите с `ADMIN_EMAIL` и `ADMIN_PASSWORD` из `.env`. После входа администратор попадает в `/admin`.

## 7. Ежедневный запуск

Если всё уже установлено, достаточно три команды в трёх окнах:

```powershell
# окно 1: база
docker start voltex-pg

# окно 2: API
cd C:\Users\prudn\Downloads\voltex-project\voltex\server
npm run dev

# окно 3: сайт
cd C:\Users\prudn\Downloads\voltex-project\voltex\client
npm run dev
```

Остановка: в окне с процессом нажмите `Ctrl + C`. Остановить базу: `docker stop voltex-pg`.

## 8. Частые ошибки

| Ошибка | Что делать |
|---|---|
| `P1000 Authentication failed` | Логин или пароль в `DATABASE_URL` не совпадают с контейнером. Проверьте строку из шага 4. |
| `P1001 Can't reach database server` | Контейнер не запущен или порт не тот. Выполните `docker ps`, при необходимости `docker start voltex-pg`. |
| `EADDRINUSE: port 4000` | Порт занят другим процессом. Закройте старое окно сервера или найдите процесс: `netstat -ano \| findstr :4000`. |
| `Too many requests` при входе | Сработал лимит попыток входа. Подождите 15 минут или перезапустите API. |
| Услуги не появляются | Проверьте, что API запущен и отвечает на http://localhost:4000/api/v1/services. |
| `npm` не найден | Node.js не установлен или не добавлен в PATH. Переустановите Node.js 20+ и откройте новое окно PowerShell. |
| Docker не отвечает | Запустите Docker Desktop и дождитесь статуса «Engine running». |

## 9. Пересоздание базы с нуля

Используйте только для тестовых данных: все записи будут удалены.

```powershell
docker rm -f voltex-pg
docker run -d --name voltex-pg -p 5434:5432 -e POSTGRES_USER=voltex -e POSTGRES_PASSWORD=voltex_dev -e POSTGRES_DB=voltex postgres:16
cd C:\Users\prudn\Downloads\voltex-project\voltex\server
npx prisma migrate deploy
npm run dev
```

## 10. Тесты (по желанию)

Тесты работают с отдельной базой `voltex_test`. Подробности — в `README.md`, раздел «Тесты».
