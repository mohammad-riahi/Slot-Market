FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .
RUN DATABASE_URL="postgresql://slotmarket:buildpassword@localhost:5432/Slotmarket_dev" npx prisma generate --config prisma7.config.ts

EXPOSE 3000

CMD ["npm", "start"]