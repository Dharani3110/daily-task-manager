# ---- stage 1: build the react app ----
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build


# ---- stage 2: secure NGINX runtime ----
FROM nginxinc/nginx-unprivileged:stable-alpine

# Upgrade vulnerable Alpine packages
USER root

RUN apk update \
    && apk upgrade --no-cache \
    && apk add --no-cache 'nginx>=1.30.7-r0' \
    && apk info -v nginx

# Return to non-root execution
USER nginx

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

