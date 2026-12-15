# ---- stage 1: build the react app ----
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- stage 2: serve the static files with nginx (runs as non-root) ----
FROM nginxinc/nginx-unprivileged:stable-alpine

# base image runs as a non-root user, so switch to root just for the upgrade
USER root
RUN apk upgrade --no-cache
USER nginx

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
