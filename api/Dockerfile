
FROM node:20-bookworm

WORKDIR /app/api

# Copiar e instalar dependencias
COPY api/package*.json ./
RUN npm install --omit=dev

# Copiar código de la API y esquema de la base de datos
COPY api/src ./src
COPY db /app/db

# Preparar almacenamiento SQLite
RUN mkdir -p /app/data && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["npm", "start"]
