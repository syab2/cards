# Инструкции по развертыванию

## Локальная разработка

### Требования
- Node.js 20+
- npm или yarn
- Docker и Docker Compose (опционально)

### Шаги

1. **Клонирование и настройка**
   ```bash
   git clone <repo-url>
   cd cards
   cp .env.example .env
   ```

2. **Настройка .env**
   Откройте `.env` и укажите ваш `OPENROUTER_API_KEY`

3. **Запуск через Docker (рекомендуется)**
   ```bash
   docker-compose up --build
   ```

4. **Или запуск без Docker**

   Backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Заполните OPENROUTER_API_KEY
   npx prisma migrate dev
   npm run dev
   ```

   Frontend (в другом терминале):
   ```bash
   cd frontend
   npm install
   npm start
   ```

## Production развертывание

### Через Docker

1. Настройте `.env` с production значениями
2. Запустите:
   ```bash
   docker-compose up -d --build
   ```

### Настройка Telegram Mini App

**⚠️ ВАЖНО: Docker и localhost**

Когда вы запускаете проект через `docker-compose up`, приложение доступно только на вашем компьютере по адресу `http://localhost:3000`. 

**Telegram НЕ МОЖЕТ обращаться к localhost напрямую!** Telegram требует публичный HTTPS URL.

**Решение: Используйте VK Tunnel (встроен в проект)**

VK Tunnel автоматически создаёт публичный HTTPS URL для вашего локального приложения, аналогично ngrok, но встроен в проект.

1. **Установите зависимости:**
   ```bash
   npm install
   ```
   Это установит `@vkontakte/vk-tunnel` как dev-зависимость.

2. **Запустите приложение:**
   ```bash
   docker-compose up -d
   ```

3. **Запустите VK Tunnel:**
   ```bash
   npm run tunnel:start
   ```
   
   **Важно:** При первом запуске VK Tunnel потребует авторизацию:
   - В терминале появится ссылка для авторизации
   - Откройте её в браузере и войдите через VK аккаунт
   - Вернитесь в терминал и нажмите ENTER для продолжения
   
   После авторизации туннель будет работать автоматически при последующих запусках.
   
4. **Скопируйте HTTPS URL:**
   После успешной авторизации в выводе туннеля появится URL, например: `https://abc123-def456.vk-tunnel.ru`
   
5. **Создайте бота:**
   - Напишите [@BotFather](https://t.me/BotFather)
   - Отправьте `/newbot` и следуйте инструкциям
   
6. **Создайте Mini App:**
   - Отправьте `/newapp` в BotFather
   - Выберите вашего бота
   - Укажите URL от VK Tunnel (например: `https://abc123-def456.vk-tunnel.ru`)
   - Укажите название приложения

7. **Готово!** Теперь можно открыть Mini App через вашего бота

**Альтернатива: Деплой на сервер**

Если у вас есть сервер с публичным доменом:
1. Разверните приложение на сервере
2. Настройте HTTPS (обязательно для Telegram)
3. Укажите ваш домен в BotFather

**Почему нужен VK Tunnel?**
- Docker создаёт контейнеры только на вашем локальном компьютере
- Telegram работает через интернет и не может обращаться к `localhost`
- VK Tunnel создаёт туннель: интернет → VK Tunnel сервер → ваш localhost
- В отличие от ngrok, VK Tunnel встроен в проект и не требует отдельной установки

### Переменные окружения

**Backend:**
- `OPENROUTER_API_KEY` - обязательный, API ключ OpenRouter
- `DATABASE_URL` - путь к SQLite БД (по умолчанию `file:./data/database.db`)
- `PORT` - порт backend (по умолчанию 3001)
- `CORS_ORIGIN` - разрешённые origins через запятую

**Frontend:**
- `REACT_APP_API_URL` - URL backend API (в production оставить пустым для использования nginx proxy)

## Миграции базы данных

При первом запуске Prisma автоматически создаст БД и применит миграции.

Для ручного управления:
```bash
cd backend
npx prisma migrate dev      # Создать новую миграцию
npx prisma migrate deploy   # Применить миграции (production)
npx prisma studio          # Открыть Prisma Studio для просмотра данных
```

## Проверка работоспособности

1. Backend health check: `http://localhost:3001/health`
2. Frontend: `http://localhost:3000`
3. Загрузите тестовый файл `example-questions.txt`

## Troubleshooting

### Ошибка "OPENROUTER_API_KEY is not set"
- Проверьте, что `.env` файл существует и содержит ключ
- В Docker убедитесь, что переменная передана в `docker-compose.yml`

### Ошибка подключения к БД
- Убедитесь, что директория `backend/data` существует и доступна для записи
- Проверьте путь в `DATABASE_URL`

### CORS ошибки
- Проверьте `CORS_ORIGIN` в `.env`
- Убедитесь, что frontend URL добавлен в список разрешённых

### Проблемы с парсингом файла
- Проверьте формат входного файла
- Убедитесь, что OpenRouter API ключ валиден
- Проверьте логи backend для деталей ошибки
