FROM node:20-alpine

# Устанавливаем OpenSSL для Prisma
# Prisma требует OpenSSL для работы с базой данных
RUN apk add --no-cache openssl openssl-dev

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate

# Создаём директории для данных
RUN mkdir -p /app/data /app/uploads

EXPOSE 3001

# Инициализация БД и запуск сервера
# Для MVP используем db push (быстрее, чем миграции)
CMD npx prisma db push --skip-generate && npm start
