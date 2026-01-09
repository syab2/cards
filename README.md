# Cards - Telegram Mini App для подготовки к экзаменам

MVP приложения для загрузки вопросов и ответов из .txt файлов и изучения их через карточки.

## Структура проекта

- `backend/` - Node.js + Fastify + Prisma + SQLite
- `frontend/` - React + Telegram Web Apps SDK

## Быстрый старт

### 1. Настройка окружения

**Создайте файл `.env` в корне проекта:**

```bash
# Вариант 1: Скопируйте шаблон
cp env-template.txt .env

# Вариант 2: Создайте вручную
# Создайте файл .env и добавьте:
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

**Получить API ключ:**
1. Зайдите на https://openrouter.ai/
2. Зарегистрируйтесь или войдите
3. Перейдите в настройки → API Keys
4. Создайте новый ключ
5. Скопируйте его в `.env` файл

**⚠️ Без этого ключа приложение не будет работать!**

Подробнее: см. `ENV_SETUP.md` или `QUICKSTART.md`

### 2. Запуск через Docker

```bash
docker-compose up --build
```

Приложение будет доступно:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

### 3. Использование в Telegram

**Важно:** Docker создаёт приложение только на вашем локальном компьютере (localhost). Telegram не может напрямую обращаться к localhost.

**Для тестирования в Telegram Mini App:**

**Использование VK Tunnel (встроен в проект)**
1. Установите зависимости: `npm install`
2. Запустите приложение: `docker-compose up -d`
3. В отдельном терминале запустите туннель: `npm run tunnel:start`
4. Скопируйте полученный HTTPS URL из вывода туннеля
5. Создайте бота через [@BotFather](https://t.me/BotFather)
6. Используйте команду `/newapp` и укажите URL от VK Tunnel

**Альтернатива: Деплой на сервер**
Разверните приложение на сервере с публичным IP/доменом и укажите этот URL в BotFather.

**Подробнее:** 
- Быстрый старт: `QUICKSTART.md`
- Настройка туннеля: `TUNNEL_SETUP.md`
- Развертывание: `DEPLOYMENT.md`

## Разработка без Docker

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Заполните OPENROUTER_API_KEY в .env
npx prisma migrate dev
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm start
```

## API Endpoints

- `GET /health` - проверка работоспособности
- `POST /api/subjects` - загрузка .txt файла (multipart/form-data, поле `file`)
- `GET /api/subjects` - список всех предметов
- `GET /api/subjects/:id` - вопросы и ответы конкретного предмета

## Формат входного файла

Файл `.txt` может содержать вопросы и ответы в любом формате. ИИ автоматически определит пары вопрос-ответ.

Пример (см. `example-questions.txt`):

```
1. Что такое гражданский процесс?
Гражданский процесс — это установленный законом порядок рассмотрения и разрешения гражданских дел.

2. Какие стадии гражданского процесса существуют?
К стадиям относятся возбуждение дела, подготовка, судебное разбирательство и т.д.
```

## Особенности

- ✅ Парсинг через DeepSeek AI (через OpenRouter)
- ✅ Сохранение оригинального текста без изменений
- ✅ Карточки с вопросами и ответами (accordion)
- ✅ Переключатель случайного порядка вопросов
- ✅ SQLite база данных
- ✅ Docker-окружение
- ✅ Telegram Web Apps SDK интеграция

## Технологии

- **Backend**: Node.js, Fastify, Prisma, SQLite
- **Frontend**: React, Telegram Web Apps SDK
- **AI**: DeepSeek через OpenRouter API
