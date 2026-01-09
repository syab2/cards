# Быстрая инструкция по деплою на Vercel

## ⚡ Быстрый старт (5 минут)

### 1. Создайте PostgreSQL базу данных

**Вариант A: Vercel Postgres (самый простой)**
1. Войдите в [Vercel Dashboard](https://vercel.com/dashboard)
2. Создайте новый проект (или откройте существующий)
3. Перейдите в **Storage** → **Create Database** → **Postgres**
4. Скопируйте **Connection String**

**Вариант B: Supabase (бесплатно)**
1. Зайдите на [supabase.com](https://supabase.com)
2. Создайте проект
3. Перейдите в **Settings** → **Database**
4. Скопируйте **Connection String** (URI)

### 2. Подключите проект к Vercel

1. Убедитесь, что проект на GitHub
2. В [Vercel Dashboard](https://vercel.com/dashboard) нажмите **Add New Project**
3. Выберите ваш репозиторий
4. Нажмите **Import**

### 3. Настройте переменные окружения

В настройках проекта → **Settings** → **Environment Variables** добавьте:

```
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
OPENROUTER_API_KEY=your_key_here
```

**Важно:** Добавьте для всех окружений (Production, Preview, Development)

### 4. Деплой

1. Нажмите **Deploy**
2. Дождитесь завершения (3-5 минут)

### 5. Примените миграции Prisma

После первого деплоя:

```bash
# Установите Vercel CLI
npm i -g vercel

# Подключите проект
vercel link

# Скачайте переменные
vercel env pull .env.local

# Примените миграции
cd backend
DATABASE_URL="$(grep DATABASE_URL ../.env.local | cut -d '=' -f2-)" npx prisma db push
```

Или используйте Prisma Studio для создания таблиц вручную.

### 6. Проверьте работу

1. Откройте ваш URL: `https://your-project.vercel.app`
2. Проверьте: `https://your-project.vercel.app/api/health`
3. Попробуйте загрузить файл

### 7. Настройте Telegram Mini App

1. Откройте [@BotFather](https://t.me/BotFather)
2. `/newapp` → выберите бота → укажите URL от Vercel

**Готово!** 🎉

## Если что-то не работает

### Ошибка сборки

1. Проверьте логи в Vercel Dashboard → **Deployments** → выберите deployment
2. Убедитесь, что все зависимости в `package.json`
3. Проверьте, что `vercel.json` правильный

### Ошибка подключения к БД

1. Проверьте `DATABASE_URL` в Environment Variables
2. Убедитесь, что БД доступна из интернета
3. Проверьте SSL режим (`?sslmode=require`)

### Функции не работают

1. Проверьте логи: **Functions** → выберите функцию → **Logs**
2. Убедитесь, что функции экспортируют `handler` по умолчанию
3. Проверьте структуру папки `api/`

### Подробная инструкция

См. [VERCEL_DEPLOY.md](VERCEL_DEPLOY.md) для детальной информации.
