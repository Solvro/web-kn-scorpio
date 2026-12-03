#Base image with Node.js
FROM node:24-alpine AS base

#Working dir
WORKDIR /app

#Enable corepack
RUN corepack enable
RUN corepack prepare pnpm@10.30.1 --activate
# 1. Deps

FROM base AS deps

#Copy dependency manifests
COPY package.json pnpm-lock.yaml* ./

#Install dependencies
RUN pnpm install --frozen-lockfile

# 2. Builder

FROM deps AS builder

#Copy application
COPY . .

#COPY .env.example .env.production

#Build application
RUN pnpm run build


# 3. Prod

FROM base AS runner

WORKDIR /app

#Environment
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=builder --chown=node:node /app/public ./public

COPY --from=builder --chown=node:node /app/.next/standalone ./

COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node

#Expose port
EXPOSE 3000

#Start application
CMD ["node","server.js"]

