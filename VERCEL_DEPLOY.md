# Инструкция по развертыванию на Vercel

## ⚠️ ВАЖНО: Изменения в проекте

Проект был адаптирован для Vercel:
- ✅ Backend переделан в serverless функции (`api/` папка)
- ✅ Prisma schema обновлён для PostgreSQL (вместо SQLite)
- ✅ VK Tunnel удалён (не нужен для production)
- ✅ Frontend настроен для работы с API на том же домене
- ✅ Создан `vercel.json` с конфигурацией

**SQLite не работает на Vercel** (read-only файловая система). Нужна PostgreSQL база данных.

## Подготовка проекта

Проект уже подготовлен для деплоя на Vercel. Структура:
- `frontend/` - React приложение (будет собран в статику)
- `api/` - Serverless функции для backend
- `backend/` - Исходный код backend (используется функциями)

## Шаг 1: Настройка базы данных PostgreSQL

### Вариант A: Vercel Postgres (рекомендуется)

1. Войдите в [Vercel Dashboard](https://vercel.com/dashboard)
2. Перейдите в ваш проект (или создайте новый)
3. Откройте вкладку **Storage**
4. Нажмите **Create Database** → выберите **Postgres**
5. Создайте базу данных (бесплатный план подходит для MVP)
6. После создания скопируйте **Connection String** (DATABASE_URL)

### Вариант B: Внешний PostgreSQL (Supabase, Neon, Railway)

1. Создайте аккаунт на одном из сервисов:
   - [Supabase](https://supabase.com) (бесплатный план)
   - [Neon](https://neon.tech) (бесплатный план)
   - [Railway](https://railway.app) (бесплатный план)

2. Создайте PostgreSQL базу данных
3. Скопируйте Connection String (DATABASE_URL)
   - Формат: `postgresql://user:password@host:port/database?sslmode=require`

## Шаг 2: Подключение проекта к Vercel

### Через GitHub (рекомендуется)

1. Убедитесь, что проект залит на GitHub
2. Войдите в [Vercel Dashboard](https://vercel.com/dashboard)
3. Нажмите **Add New Project**
4. Выберите ваш репозиторий
5. Нажмите **Import**

### Через Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
```

## Шаг 3: Настройка переменных окружения

В настройках проекта на Vercel перейдите в **Settings** → **Environment Variables** и добавьте:

### Обязательные переменные:

```
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

### Опциональные переменные:

```
NODE_ENV=production
```

**Важно:**
- `DATABASE_URL` должен быть в формате PostgreSQL connection string
- Убедитесь, что добавили переменные для всех окружений (Production, Preview, Development)

## Шаг 4: Настройка Build Settings

Vercel автоматически определит настройки из `vercel.json`, но проверьте:

1. **Framework Preset:** Other (или оставьте пустым)
2. **Root Directory:** оставьте пустым (корень проекта)
3. **Build Command:** автоматически из `vercel.json`
4. **Output Directory:** `frontend/build` (из `vercel.json`)
5. **Install Command:** `npm install` (автоматически)

## Шаг 5: Запуск миграций Prisma

После первого деплоя нужно применить миграции базы данных.

### Вариант A: Через Vercel CLI (рекомендуется)

```bash
# Установите Vercel CLI
npm i -g vercel

# Войдите в аккаунт
vercel login

# Подключите проект
vercel link

# Скачайте переменные окружения
vercel env pull .env.local

# Примените миграции
cd backend
npx prisma migrate deploy
```

### Вариант B: Через локальную БД с тем же DATABASE_URL

1. Скопируйте `DATABASE_URL` из Vercel Dashboard
2. Создайте локальный `.env` файл с этим URL
3. Выполните:
   ```bash
   cd backend
   npx prisma migrate deploy
   ```

### Вариант C: Создать миграцию через Prisma Studio

1. Подключите локально к production БД (используя DATABASE_URL из Vercel)
2. Запустите: `npx prisma studio`
3. Создайте таблицы вручную или используйте `prisma db push`

**⚠️ ВАЖНО:** Для первого деплоя можно использовать `prisma db push` вместо миграций:

```bash
cd backend
DATABASE_URL="your_postgres_url" npx prisma db push
```

## Шаг 6: Деплой

1. Нажмите **Deploy** в Vercel Dashboard
2. Дождитесь завершения сборки (может занять 3-5 минут)
3. После успешного деплоя вы получите URL вида: `https://your-project.vercel.app`

## Шаг 7: Проверка работоспособности

1. Откройте ваш URL: `https://your-project.vercel.app`
2. Проверьте health check: `https://your-project.vercel.app/api/health`
   - Должен вернуть: `{"status":"ok"}`
3. Попробуйте загрузить тестовый файл

## Шаг 8: Настройка Telegram Mini App

1. Откройте [@BotFather](https://t.me/BotFather)
2. Отправьте `/newapp` (или `/editapp` для существующего)
3. Выберите вашего бота
4. Укажите URL: `https://your-project.vercel.app`
5. Укажите название приложения

**Готово!** Ваше приложение доступно в Telegram.

## Решение проблем

### Ошибка "Prisma Client not generated"

**Решение:**
1. Убедитесь, что в корневом `package.json` есть скрипт `postinstall`:
   ```json
   "scripts": {
     "postinstall": "cd backend && npx prisma generate"
   }
   ```

2. Проверьте, что `vercel.json` содержит правильный buildCommand:
   ```json
   "buildCommand": "npm install && cd backend && npx prisma generate && cd ../frontend && npm install && npm run build"
   ```

### Ошибка "Database connection failed"

**Решение:**
1. Проверьте `DATABASE_URL` в Environment Variables на Vercel
2. Убедитесь, что база данных доступна из интернета
3. Проверьте SSL режим (должен быть `?sslmode=require` для production)
4. Проверьте, что миграции применены (см. Шаг 5)

### Ошибка "Module not found"

**Решение:**
1. Убедитесь, что все зависимости указаны в корневом `package.json`:
   - `@prisma/client`
   - `prisma`
2. Проверьте, что `node_modules` не в `.gitignore` (Vercel установит зависимости автоматически)

### Ошибка при загрузке файла

**Решение:**
1. Убедитесь, что размер файла не превышает лимиты Vercel (4.5MB для serverless функций)
2. Проверьте логи в Vercel Dashboard → **Functions** → выберите функцию → **Logs**
3. Убедитесь, что Content-Type правильный: `multipart/form-data`
4. Если проблема с парсингом, проверьте функцию `parseMultipartFormData` в `api/subjects.js`

### Функции не работают (404)

**Решение:**
1. Проверьте структуру папки `api/`:
   - `api/health.js` → `/api/health`
   - `api/subjects.js` → `/api/subjects`
   - `api/subjects/[id].js` → `/api/subjects/:id`
2. Убедитесь, что функции экспортируют `handler` по умолчанию:
   ```javascript
   export default async function handler(req, res) { ... }
   ```
3. Проверьте `vercel.json` - пути в `rewrites` должны быть правильными

### Ошибка сборки frontend

**Решение:**
1. Проверьте логи сборки в Vercel Dashboard
2. Убедитесь, что все зависимости frontend установлены
3. Проверьте, что `frontend/package.json` содержит все необходимые зависимости

### Prisma не может подключиться к БД

**Решение:**
1. Убедитесь, что `DATABASE_URL` правильный
2. Проверьте, что БД доступна из интернета (не только localhost)
3. Для Vercel Postgres: убедитесь, что база создана в том же проекте
4. Для внешних БД: проверьте firewall настройки

## Дополнительные настройки

### Увеличение таймаута функций

В `vercel.json` уже настроено:
```json
"functions": {
  "api/**/*.js": {
    "maxDuration": 60
  }
}
```

Максимальный таймаут для бесплатного плана - 10 секунд, для Pro - 60 секунд.

### Настройка CORS

CORS уже настроен в API функциях. Если нужно изменить:
- Отредактируйте `Access-Control-Allow-Origin` в `api/subjects.js` и `api/subjects/[id].js`

### Использование Vercel Postgres

Если используете Vercel Postgres, переменная `DATABASE_URL` будет автоматически доступна. Не нужно добавлять её вручную.

## Что делать, если что-то не работает

### 1. Проверьте логи

**В Vercel Dashboard:**
- Ваш проект → **Deployments** → выберите deployment → **Functions** → выберите функцию → **Logs**

**Через CLI:**
```bash
vercel logs
```

### 2. Проверьте переменные окружения

- Settings → Environment Variables
- Убедитесь, что переменные добавлены для нужного окружения (Production/Preview/Development)

### 3. Проверьте базу данных

- Убедитесь, что миграции применены
- Проверьте подключение через Prisma Studio локально:
  ```bash
  cd backend
  DATABASE_URL="your_url" npx prisma studio
  ```

### 4. Проверьте сборку локально

```bash
# Установите зависимости
npm install

# Сгенерируйте Prisma Client
cd backend && npx prisma generate && cd ..

# Соберите frontend
cd frontend && npm install && npm run build
```

### 5. Проверьте структуру проекта

Убедитесь, что:
- Папка `api/` существует в корне проекта
- Файлы в `api/` экспортируют `handler` по умолчанию
- `vercel.json` находится в корне проекта

### 6. Обратитесь за помощью

- [Vercel Community](https://github.com/vercel/vercel/discussions)
- [Prisma Community](https://www.prisma.io/community)
- [Vercel Documentation](https://vercel.com/docs)

## Полезные ссылки

- [Vercel Documentation](https://vercel.com/docs)
- [Prisma on Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Serverless Functions](https://vercel.com/docs/functions)

## Чек-лист перед деплоем

- [ ] PostgreSQL база данных создана
- [ ] `DATABASE_URL` скопирован
- [ ] `OPENROUTER_API_KEY` получен
- [ ] Переменные окружения добавлены в Vercel
- [ ] Проект подключен к Vercel через GitHub
- [ ] `vercel.json` проверен
- [ ] Миграции Prisma готовы (или будет использован `db push`)
- [ ] Frontend собирается локально без ошибок

После выполнения всех пунктов можно деплоить!
