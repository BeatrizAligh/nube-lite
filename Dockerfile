# syntax=docker/dockerfile:1
# 1) Build de producción (sin .env: los valores públicos tienen default y los destinos los pone nginx).
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# 2) nginx sirve el build y hace de "backend": proxy de /api y /cdn, cabeceras y CSP.
FROM nginx:1.29-alpine
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV API_UPSTREAM_URL=https://dummyjson.com \
    CDN_UPSTREAM_URL=https://cdn.dummyjson.com
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
