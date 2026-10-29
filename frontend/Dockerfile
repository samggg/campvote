FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
RUN npm ci --ignore-scripts
COPY frontend frontend
RUN npm run build --workspace=@campvote/frontend
FROM caddy:2-alpine
COPY --from=build /app/frontend/dist /srv
COPY infrastructure/Caddyfile /etc/caddy/Caddyfile
