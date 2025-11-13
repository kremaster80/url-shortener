# Базовый образ - Node.js 18 на Alpine Linux (очень легкий)
FROM node:18-alpine

# Устанавливаем рабочую директорию внутри контейнера
WORKDIR /app

# Копируем package.json и package-lock.json в первую очередь
# Это позволяет Docker кэшировать зависимости
COPY package*.json ./

# Устанавливаем зависимости
# --only=production - устанавливаем только production зависимости (без devDependencies)
RUN npm ci --only=production

# Копируем ВЕСЬ исходный код в контейнер
COPY . .

# Создаем папку для логов (чтобы не было ошибок при записи)
RUN mkdir -p logs

# Создаем не-root пользователя для безопасности
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Меняем владельца файлов на non-root пользователя
RUN chown -R nextjs:nodejs /app

# Переключаемся на non-root пользователя
USER nextjs

# Открываем порт, который будет слушать приложение
EXPOSE 3000

# Команда для запуска приложения
CMD ["npm", "start"]