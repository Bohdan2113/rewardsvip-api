FROM node:24.13.0 AS builder
ARG SENTRY_ORG
ARG SENTRY_PROJECT
ARG SENTRY_AUTH_TOKEN

ENV SENTRY_ORG="${SENTRY_ORG}"
ENV SENTRY_PROJECT="${SENTRY_PROJECT}"
ENV SENTRY_AUTH_TOKEN="${SENTRY_AUTH_TOKEN}"

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./
COPY prisma.config.ts ./
COPY kick.public.key ./
COPY prisma ./prisma/
COPY .npmrc ./

RUN npm ci && npm cache clean --force

COPY . .

RUN npm run build

FROM node:24.13.0

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/tsconfig*.json ./
COPY --from=builder /app/prisma.config.ts ./
COPY --from=builder /app/kick.public.key ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/@types ./@types
COPY --from=builder /app/src ./src
COPY --from=builder /app/libs ./libs
COPY --from=builder /app/static ./static

RUN apt-get update && apt-get install -y apt-transport-https ca-certificates curl gnupg && \
    curl -sLf --retry 3 --tlsv1.2 --proto "=https" 'https://packages.doppler.com/public/cli/gpg.DE2A7741A397C129.key' | gpg --dearmor -o /usr/share/keyrings/doppler-archive-keyring.gpg && \
    echo "deb [signed-by=/usr/share/keyrings/doppler-archive-keyring.gpg] https://packages.doppler.com/public/cli/deb/debian any-version main" | tee /etc/apt/sources.list.d/doppler-cli.list && \
    apt-get update && \
    apt-get -y install doppler

# Drop root: run the server as the image's built-in unprivileged `node` user.
# App code is read-only at runtime; uploads go to object storage, logs to stdout,
# and the DB driver is a JS adapter (no native engine writes). Port 4000 is >1024.
USER node

EXPOSE 4000

CMD ["doppler", "run", "--preserve-env=APP_ROLE", "--", "npm", "run", "start"]
