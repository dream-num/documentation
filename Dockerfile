ARG BASE_IMAGE="node:24-alpine"

FROM ${BASE_IMAGE} AS base

# Builder stage
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
FROM base AS builder
WORKDIR /app

# Optional proxy used by build commands such as pnpm install.
ARG HTTP_PROXY=""
ARG PROXY_SSL=""

ARG NPM_REGISTRY=""
RUN [[ "${NPM_REGISTRY}" != "" ]] && npm config set registry ${NPM_REGISTRY} || echo "Skip setting NPM_REGISTRY"

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY buildconfigs ./buildconfigs
ENV NODE_EXTRA_CA_CERTS=${PROXY_SSL}
RUN corepack enable pnpm \
  && HTTP_PROXY="${HTTP_PROXY}" HTTPS_PROXY="${HTTP_PROXY}" HUSKY=0 pnpm install --frozen-lockfile

COPY . .

# Environment variables
ARG NEXT_POSTHOG_APIKEY=""
ARG NEXT_PUBLIC_DOCS_SOURCE_REF="dev"
ARG NEXT_PUBLIC_SHOWCASES_ORIGIN="https://office.univer.ai"
ENV NEXT_PUBLIC_SHOWCASES_ORIGIN=${NEXT_PUBLIC_SHOWCASES_ORIGIN}
ARG NODE_MAX_OLD_SPACE_SIZE="4096"
RUN echo "NEXT_POSTHOG_APIKEY=${NEXT_POSTHOG_APIKEY}" >> .env
ENV NEXT_PUBLIC_DOCS_SOURCE_REF=${NEXT_PUBLIC_DOCS_SOURCE_REF}

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
ENV NEXT_TELEMETRY_DISABLED=1

# Rebuild this stage when the client license changes, retaining the dependency cache.
FROM builder AS build
# The shared documentation runner mounts the client license as CLIENT_LICENSE_TEXT.
RUN --mount=type=secret,id=CLIENT_LICENSE_TEXT,required=true \
  --mount=type=cache,id=univer-docs-next,target=/app/.next/cache,sharing=locked \
  --mount=type=cache,id=univer-docs-mdx,target=/app/.amamo-mdx/cache,sharing=locked \
  test -s /run/secrets/CLIENT_LICENSE_TEXT \
  && UNIVER_LICENSE="$(cat /run/secrets/CLIENT_LICENSE_TEXT)" \
  NODE_OPTIONS="--max-old-space-size=${NODE_MAX_OLD_SPACE_SIZE}" pnpm build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
# Uncomment the following line in case you want to disable telemetry during runtime.
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=build /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static .next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
