# ============================================
# Dockerfile para desarrollo del Rancho App
# Node 20 alpine + Prisma + Next.js 15
# ============================================
FROM node:20-alpine

# Dependencias del sistema necesarias para Prisma y bcrypt
RUN apk add --no-cache \
    libc6-compat \
    openssl \
    bash

WORKDIR /app

# Instalar dependencias primero (mejor caché)
COPY package.json package-lock.json* ./
COPY prisma ./prisma

# Si existe package-lock.json usa ci, si no usa install
RUN if [ -f package-lock.json ]; then \
      npm ci; \
    else \
      npm install; \
    fi

# Copiar el resto del código (en compose se sobreescribe con volumen)
COPY . .

ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1

EXPOSE 3000

# El comando real lo define docker-compose.yml
CMD ["npm", "run", "dev"]
