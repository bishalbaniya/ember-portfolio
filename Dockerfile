FROM oven/bun:1.5.0 AS frontend
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY src/ src/
COPY public/ public/
COPY index.html tsconfig.json vite.config.ts ./
ENV VITE_PORTFOLIO_API=/api/portfolio
RUN bun run build

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=frontend /app/dist /srv
