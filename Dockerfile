# 1. build stage
FROM node:24.15.0-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && corepack prepare pnpm@10.33.3 --activate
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