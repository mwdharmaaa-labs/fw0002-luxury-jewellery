FROM node:24-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci --ignore-scripts; else npm install --ignore-scripts; fi
COPY . .
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0
ENV DB_PATH=/app/data/veral.sqlite

RUN addgroup -g 1001 -S appgroup && adduser -u 1001 -S appuser -G appgroup \
  && mkdir -p /app/data && chown -R appuser:appgroup /app

COPY --chown=appuser:appgroup package.json ./
COPY --chown=appuser:appgroup server ./server
COPY --from=builder --chown=appuser:appgroup /app/dist ./dist

USER appuser
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null 2>&1 || exit 1
CMD ["node", "server/index.mjs"]
