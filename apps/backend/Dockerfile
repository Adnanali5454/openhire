FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json* ./
COPY prisma ./prisma/

RUN npm install --frozen-lockfile

COPY tsconfig.json ./
COPY src ./src

RUN npx prisma generate
RUN npm run build

# ── Production stage ──────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

COPY package.json package-lock.json* ./
COPY prisma ./prisma/

RUN npm install --frozen-lockfile

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

RUN chown -R nodejs:nodejs /app
USER nodejs

# Use shell form so Railway's PORT variable is respected at runtime
EXPOSE ${PORT:-3001}

# Create or update the tables, then start. `db push` stops instead of dropping data.
# Seeding is skipped on restart to protect live data.
# The first admin comes from ADMIN_EMAIL and ADMIN_PASSWORD (see RAILWAY_SETUP.md).
CMD ["sh", "-c", "npx prisma db push --skip-generate && node dist/index.js"]
