# 1. build stage
FROM node:24.17.0-alpine AS builder
WORKDIR /app

ARG VITE_API_PORTFOLIO_BALANCE_TRACKER_BASE_URL
ARG VITE_API_TRANSACTION_SERVICE_BASE_URL
ARG VITE_API_AURUM_BALANCE_TRACKER_BASE_URL

ENV VITE_API_PORTFOLIO_BALANCE_TRACKER_BASE_URL=$VITE_API_PORTFOLIO_BALANCE_TRACKER_BASE_URL
ENV VITE_API_TRANSACTION_SERVICE_BASE_URL=$VITE_API_TRANSACTION_SERVICE_BASE_URL
ENV VITE_API_AURUM_BALANCE_TRACKER_BASE_URL=$VITE_API_AURUM_BALANCE_TRACKER_BASE_URL

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable
ENV HUSKY=0
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# 2. production stage (nginx, non-root)
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# SPA routing fix
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 5173
CMD ["nginx", "-g", "daemon off;"]