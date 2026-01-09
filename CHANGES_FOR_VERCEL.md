# Изменения для деплоя на Vercel

## Что было изменено

### 1. Структура проекта

**Добавлено:**
- `api/` - папка с serverless функциями для Vercel
  - `api/health.js` - health check endpoint
  - `api/subjects.js` - список и создание предметов
  - `api/subjects/[id].js` - получение предмета по ID
- `vercel.json` - конфигурация для Vercel

**Удалено:**
- `scripts/start-tunnel.js` - VK Tunnel скрипт
- `scripts/start-with-tunnel.js` - VK Tunnel скрипт
- `TUNNEL_SETUP.md` - документация по VK Tunnel

### 2. Backend изменения

**Prisma Schema:**
- Изменён provider с `sqlite` на `postgresql`
- Теперь требуется PostgreSQL база данных

**API Routes:**
- Backend переделан в serverless функции
- Функции находятся в папке `api/`
- Используют стандартный формат Vercel: `export default async function handler(req, res)`

**Парсинг файлов:**
- Реализован собственный парсер multipart/form-data (работает в serverless окружении)
- Файлы сохраняются во временную директорию `/tmp`

### 3. Frontend изменения

**API URL:**
- Обновлена логика определения API URL
- В production на Vercel использует относительные пути (`/api/...`)

### 4. Зависимости

**Добавлено в корневой `package.json`:**
- `@prisma/client`
- `prisma`

**Удалено:**
- `@vkontakte/vk-tunnel`

**Скрипты:**
- Добавлен `postinstall` для генерации Prisma Client

### 5. Конфигурация

**vercel.json:**
- Настроен build command с генерацией Prisma Client
- Настроены rewrites для API и frontend
- Установлен таймаут функций 60 секунд

## Что нужно сделать вручную

### 1. Создать PostgreSQL базу данных

Выберите один из вариантов:
- Vercel Postgres (рекомендуется)
- Supabase (бесплатный план)
- Neon (бесплатный план)
- Railway (бесплатный план)

### 2. Применить миграции Prisma

После создания БД нужно применить схему:

```bash
# Локально (с DATABASE_URL из Vercel)
cd backend
DATABASE_URL="your_postgres_url" npx prisma db push

# Или через миграции
DATABASE_URL="your_postgres_url" npx prisma migrate deploy
```

### 3. Настроить переменные окружения в Vercel

В Settings → Environment Variables добавьте:
- `DATABASE_URL` - PostgreSQL connection string
- `OPENROUTER_API_KEY` - ваш API ключ

## Возможные проблемы

### Проблема с парсингом multipart

Если загрузка файлов не работает, возможно проблема в парсинге multipart. В этом случае:

1. Проверьте логи в Vercel Dashboard
2. Убедитесь, что Content-Type правильный: `multipart/form-data`
3. Попробуйте использовать библиотеку `busboy` вместо ручного парсинга

### Проблема с Prisma

Если Prisma не генерируется:
1. Проверьте, что `postinstall` скрипт в `package.json`
2. Проверьте buildCommand в `vercel.json`
3. Убедитесь, что `prisma` и `@prisma/client` в dependencies

### Проблема с базой данных

Если БД не подключается:
1. Проверьте формат DATABASE_URL (должен быть PostgreSQL)
2. Убедитесь, что БД доступна из интернета
3. Проверьте SSL режим (`?sslmode=require`)

## Следующие шаги

1. Прочитайте [VERCEL_DEPLOY.md](VERCEL_DEPLOY.md) для подробной инструкции
2. Создайте PostgreSQL базу данных
3. Подключите проект к Vercel
4. Настройте переменные окружения
5. Деплой!
