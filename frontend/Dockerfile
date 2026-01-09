FROM node:20-alpine as build

WORKDIR /app

# Увеличиваем память для Node.js (нужно для react-scripts)
ENV NODE_OPTIONS=--max-old-space-size=4096

# Устанавливаем зависимости
COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

ARG REACT_APP_API_URL=
ENV REACT_APP_API_URL=${REACT_APP_API_URL}

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/build /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
