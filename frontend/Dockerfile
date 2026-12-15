
# ---- stage 1: build React application ----
FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build


# ---- stage 2: NGINX runtime ----
FROM nginx/nginx-unprivileged:stable-alpine

# Upgrade Alpine packages, including BusyBox
USER root

RUN apk update \
    && apk upgrade --no-cache \
    && apk info -v busybox busybox-binsh ssl_client

# Restore non-root execution
USER nginx

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
