FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
COPY backend/prisma backend/prisma
RUN npm ci
COPY backend backend
RUN npm run build --workspace=@campvote/backend
WORKDIR /app/backend
USER node
EXPOSE 3001
CMD ["sh", "-c", "npm run migrate && npm start"]
