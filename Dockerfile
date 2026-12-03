FROM node:24-alpine AS base
WORKDIR /app

# install pnpm
RUN corepack enable
RUN corepack prepare pnpm@10.30.1 --activate

# 1. Deps
FROM base AS deps

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

# 2. Builder
FROM deps AS builder

ARG NEXT_PUBLIC_DIRECTUS_URL
ARG DIRECTUS_URL
ARG CMS_URL
ENV NEXT_PUBLIC_DIRECTUS_URL=$NEXT_PUBLIC_DIRECTUS_URL
ENV DIRECTUS_URL=$DIRECTUS_URL
ENV CMS_URL=$CMS_URL

# copy & build
COPY . .
RUN pnpm run build

# 3. Prod
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
USER node:node
EXPOSE 3000

ENTRYPOINT ["node","server.js"]
