# Настройка VK Tunnel для Telegram Mini App

## Что такое VK Tunnel?

VK Tunnel — это утилита от VK, которая создаёт публичный HTTPS URL для вашего локального приложения. Аналогично ngrok, но встроена в проект и не требует отдельной установки.

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

Это установит `@vkontakte/vk-tunnel` как dev-зависимость.

### 2. Запуск приложения

Убедитесь, что приложение запущено:

```bash
docker-compose up -d
```

Или запустите без Docker (см. `DEPLOYMENT.md`).

### 3. Запуск туннеля

```bash
npm run tunnel:start
```

### 4. Авторизация (только при первом запуске)

При первом запуске VK Tunnel попросит авторизацию:

1. В терминале появится сообщение:
   ```
   Please open the following link in your browser and log in: 
   https://oauth.vk.ru/code_auth?stage=check&code=XXXXX
   ```

2. Откройте эту ссылку в браузере

3. Войдите через ваш VK аккаунт

4. Вернитесь в терминал и нажмите **ENTER**

5. После успешной авторизации вы увидите URL туннеля:
   ```
   Tunnel URL: https://abc123-def456.vk-tunnel.ru
   ```

### 5. Использование URL

Скопируйте полученный HTTPS URL и используйте его в BotFather при создании Mini App:

1. Откройте [@BotFather](https://t.me/BotFather)
2. Отправьте `/newapp`
3. Выберите вашего бота
4. Вставьте URL от VK Tunnel
5. Укажите название приложения

## Команды

### Основные команды

```bash
# Запуск туннеля (простой способ)
npm run tunnel:start

# Запуск через скрипт (с обработкой ошибок)
npm run tunnel
```

### Переменные окружения

Вы можете настроить порт через переменную окружения:

```bash
# Для порта 3000 (по умолчанию)
TUNNEL_PORT=3000 npm run tunnel:start

# Для другого порта
TUNNEL_PORT=8080 npm run tunnel:start
```

## Решение проблем

### Туннель не запускается

1. **Проверьте установку:**
   ```bash
   npm list @vkontakte/vk-tunnel
   ```

2. **Переустановите пакет:**
   ```bash
   npm install --save-dev @vkontakte/vk-tunnel
   ```

3. **Или установите глобально:**
   ```bash
   npm install -g @vkontakte/vk-tunnel
   ```

### Ошибка авторизации

- Убедитесь, что вы открыли ссылку в браузере
- Проверьте, что вы вошли в VK аккаунт
- Попробуйте использовать другой браузер или режим инкогнито

### URL не работает в Telegram

- Убедитесь, что URL начинается с `https://`
- Проверьте, что приложение запущено на указанном порту
- Убедитесь, что туннель активен (не закрыт терминал)
- Попробуйте перезапустить туннель

### Туннель закрывается

VK Tunnel работает пока открыт терминал. Если нужно запустить в фоне:

**Windows (PowerShell):**
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run tunnel:start"
```

**Linux/Mac:**
```bash
nohup npm run tunnel:start > tunnel.log 2>&1 &
```

## Альтернативы

Если VK Tunnel не подходит, можно использовать:

- **ngrok**: https://ngrok.com/
- **xTunnel**: https://xtunnel.ru/
- **localtunnel**: `npm install -g localtunnel && lt --port 3000`

## Дополнительная информация

- Документация VK Tunnel: см. README пакета `@vkontakte/vk-tunnel`
- Подробнее о развертывании: `DEPLOYMENT.md`
- Быстрый старт: `QUICKSTART.md`
