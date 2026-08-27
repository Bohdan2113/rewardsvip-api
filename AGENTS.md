# AGENTS.md — Rewriards VIP API

> **Project**: Rewards VIP API
> **Stack**: NestJS 11 + TypeScript 5.9 + Prisma 7.8 + PostgreSQL + Redis
> **Author**: EvoVerse
> **Last Updated**: 2025-01-XX

---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Architecture Principles](#architecture-principles)
- [Coding Conventions](#coding-conventions)
- [Key Module Paths](#key-module-paths)
- [Database Schema](#database-schema)
- [Shared Libraries (`libs/common`)](#shared-libraries-libsccommon)
- [Environment & Deployment](#environment--deployment)
- [AI Agent Permission Matrix](#ai-agent-permission-matrix)

---

## Project Overview

**Rewards VIP API** is a comprehensive backend API built with NestJS for managing user engagement, rewards, and content creation features. The system provides functionalities for creators, users, and administrators to interact through various engagement mechanisms including challenges, raffles, lootboxes, events, live streams, subscriptions, and more.

### Core Capabilities

| Domain               | Description                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| **Authentication**   | Multi-provider OAuth (Discord, Google, Steam, Twitch, Kick); session-based auth; 2FA (TOTP/email) |
| **Creator Platform** | Creator dashboards, staff management, custom branding, content controls                           |
| **Rewards System**   | Achievements with rarity tiers, lootboxes with items, raffle management                           |
| **Challenges**       | Custom challenge templates with progress tracking and challenge chains                            |
| **Store System**     | Multi-store management, product catalog, categories, favorites, order processing                  |
| **Live Streams**     | Stream management from Twitch/Kick, real-time chat, leaderboards, watch tracking                  |
| **Events**           | Event creation and management for tournaments, streams, and raffles                               |
| **Support System**   | Ticket management with categories, priorities, and staff assignment                               |
| **Wallet System**    | Multi-type wallets (USD, GENERAL, STREAMER, TIME_BASED, WAGER) with transaction history           |
| **Notifications**    | Real-time notifications via WebSockets with email fallback via SendGrid                           |
| **Leaderboards**     | Dynamic leaderboards with records, prizes, and exclusions                                         |
| **Inventory**        | User inventory items management                                                                   |
| **Subscriptions**    | User subscriptions with referral tracking and statistics                                          |

---

## Technology Stack

### Core Framework

| Technology     | Version | Purpose                       |
| -------------- | ------- | ----------------------------- |
| **NestJS**     | 11.x    | Progressive Node.js framework |
| **TypeScript** | 5.9.x   | Strict typing                 |
| **Node.js**    | 22 / 24 | Runtime environment           |

### Database & Storage

| Technology               | Version | Purpose                                   |
| ------------------------ | ------- | ----------------------------------------- |
| **PostgreSQL**           | 14+     | Primary database                          |
| **Prisma**               | 7.8.x   | ORM with schema-per-file approach         |
| **Redis**                | 6+      | Caching, sessions, rate limiting, pub/sub |
| **BullMQ**               | 5.79.x  | Job queue for background processing       |
| **Google Cloud Storage** | —       | Object storage for files                  |
| **Cloudflare**           | —       | Image processing and optimization         |

### Authentication & Security

| Technology          | Version | Purpose                             |
| ------------------- | ------- | ----------------------------------- |
| **Passport.js**     | 0.7.x   | Authentication middleware           |
| **JWT**             | 11.x    | Token-based authentication          |
| **express-session** | 1.19.x  | Session management with Redis store |
| **Helmet**          | 8.x     | HTTP security headers               |
| **bcrypt**          | 6.x     | Password hashing                    |
| **cryptr**          | 6.4.x   | Encryption utilities                |

### Monitoring & Observability

| Technology     | Version             | Purpose                                   |
| -------------- | ------------------- | ----------------------------------------- |
| **Sentry**     | 10.x                | Error tracking and performance monitoring |
| **Pino**       | via nestjs-pino     | Structured logging                        |
| **Swagger**    | via @nestjs/swagger | API documentation (`/swagger`)            |
| **Prometheus** | prom-client 15.x    | Metrics collection                        |
| **Bull Board** | 8.x                 | Job queue monitoring (`/jobs`)            |

### Third-Party Integrations

| Technology                 | Purpose                               |
| -------------------------- | ------------------------------------- |
| **SendGrid**               | Transactional email delivery          |
| **Twurple (@twurple/api)** | Twitch stream integration (chat, API) |
| **Kick API**               | Kick platform integration             |
| **Firebase**               | Additional services                   |
| **@maxmind/geoip2**        | GeoIP detection                       |

### Development Tools

| Technology                  | Purpose                             |
| --------------------------- | ----------------------------------- |
| **Docker / Docker Compose** | Containerization                    |
| **ESLint (flat config)**    | Code quality (`eslint.config.mjs`)  |
| **Prettier**                | Code formatting                     |
| **Vitest**                  | Unit testing                        |
| **Husky + lint-staged**     | Git hooks                           |
| **Doppler**                 | Configuration management (optional) |

---

## Architecture Principles

### 1. Layered Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    API Layer (Controllers)              │
│  Public │ User │ Creator │ Admin │ Common               │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────┼─────────────────────────────┐
│                 Service Layer (Business Logic)          │
│  Domain services per feature module                     │
└───────────────────────────┼─────────────────────────────┘
                            │
┌───────────────────────────┼─────────────────────────────┐
│                 Data Layer (Prisma + Redis)             │
│  PostgreSQL │ Redis │ BullMQ │ GCS │ WebSockets        │
└───────────────────────────┴─────────────────────────────┘
```

### 2. Role-Based Controller Segregation

Each feature module exposes multiple controllers scoped by access level:

| Scope Prefix | Description       | Access Level           |
| ------------ | ----------------- | ---------------------- |
| `/common`    | Shared endpoints  | Mix of public/auth     |
| `/public`    | Public endpoints  | Anyone                 |
| `/users`     | User endpoints    | Authenticated users    |
| `/creators`  | Creator endpoints | Authenticated creators |
| `/admin`     | Admin endpoints   | Admin users            |

### 3. Module Organization Pattern

Every feature module in [`src/`](src/) follows a consistent structure:

```
src/[module]/
├── [module].module.ts              # NestJS module definition
├── controllers/
│   ├── [module].public.controller.ts
│   ├── [module].user.controller.ts
│   ├── [module].creator.controller.ts
│   └── [module].admin.controller.ts
├── services/
│   ├── [module].public.service.ts
│   ├── [module].user.service.ts
│   ├── [module].creator.service.ts
│   ├── [module].admin.service.ts
│   └── [module].notifications.service.ts  (if applicable)
├── dto/
│   ├── requests/
│   │   ├── body/        # Request body DTOs
│   │   ├── params/      # Path/query param DTOs
│   │   └── query/       # Query DTOs
│   └── responses/       # Response DTOs
├── guards/               # Route guards (if module-specific)
└── enums/                # Module-specific enums
```

### 4. Global Infrastructure

The [`AppModule`](src/app.module.ts:1) registers global singleton services:

- **Authentication Guard** (`AuthGuard`) — Applied to all routes by default
- **Rate Limiting** — Throttler with Redis storage (1200 requests/min)
- **Sentry Global Filter** — Error capture
- **Metrics Interceptor** — HTTP metrics collection for Prometheus
- **PrismaModule** — Database connection pool
- **RedisModule** — Redis connection
- **Cache System** — Keyv + Redis with AOP decorators
- **Distributed Locking** — MurLock for Redis-based distributed locks
- **BullMQ + Bull Board** — Job queues with UI at `/jobs`

### 5. Worker / Web Split

The application supports a **dual-role deployment** pattern controlled by `APP_ROLE` environment variable:

- **`web` role** (default): HTTP + WebSocket gateway, no background workers
- **`worker` role**: BullMQ workers, schedulers, stream consumers, chat ingestion

A startup validation ensures `APP_ROLE` matches `IS_WORKER` to prevent misconfiguration.

### 6. Error Handling

Domain-specific error domains are registered in [`libs/common/src/exception/`](libs/common/src/exception/):

- Each domain has its own error file (e.g., [`auth-errors.domain.ts`](libs/common/src/exception/error-domains/auth-errors.domain.ts))
- Errors use machine-readable error codes (e.g., `AUTH_UNAUTHORIZED_EXCEPTION`)
- [`ErrorEngine`](libs/common/src/exception/error-bootstrap.engine.ts) registers exception filters at bootstrap

### 7. Security Principles

- **CSRF Protection** — Origin validation for non-idempotent requests ( [`main.ts:103-121`](src/main.ts:103))
- **Cookie-based sessions** with Redis storage
- **Helmet** for HTTP security headers
- **Rate limiting** with Redis-backed storage
- **File type validation** — Only images (except SVG) and CSV allowed for uploads
- **2FA enforcement** — Required for sensitive endpoints (e.g., Bull Board UI)

---

## Coding Conventions

### TypeScript Configuration

- **Strict mode** enabled
- **Explicit return types**: Recommended but not enforced (currently `warn`)
- **No `any`**: Currently `warn` (intended: `error`)
- **No unused variables**: Currently `warn` (intended: `error`)

### ESLint Rules (at [`eslint.config.mjs`](eslint.config.mjs))

| Rule                                                | Current     | Target  |
| --------------------------------------------------- | ----------- | ------- |
| `@typescript-eslint/explicit-function-return-type`  | `off`       | —       |
| `@typescript-eslint/explicit-module-boundary-types` | `off`       | —       |
| `@typescript-eslint/no-explicit-any`                | `off`       | `error` |
| `@typescript-eslint/no-unused-vars`                 | `warn` (68) | `error` |
| `@typescript-eslint/no-empty-object-type`           | `warn` (38) | `error` |
| `@typescript-eslint/no-unsafe-function-type`        | `warn` (4)  | `error` |
| `@typescript-eslint/no-namespace`                   | `warn` (2)  | `error` |
| `@typescript-eslint/ban-ts-comment`                 | `warn` (2)  | `error` |

> **Note**: Numbers in parentheses indicate remaining pre-existing violations.

### Prettier Configuration (at [`.prettierrc`](.prettierrc))

```json
{
  "printWidth": 120,
  "singleQuote": true,
  "trailingComma": "all",
  "arrayBracketSpacing": true,
  "plugins": ["prettier-plugin-sql"]
}
```

### Git Hooks (lint-staged)

| Pattern                             | Commands                            |
| ----------------------------------- | ----------------------------------- |
| `*.ts`, `*.js`                      | `eslint --fix` + `prettier --write` |
| `*.json`, `*.md`, `*.yml`, `*.yaml` | `prettier --write`                  |

### File Naming

- **Files**: `kebab-case` (e.g., `auth.guard.ts`, `user.service.ts`)
- **Classes**: `PascalCase` (e.g., `AuthGuard`, `UserService`)
- **DTOs**: `PascalCase` with role suffix (e.g., `FindEventsUserQueryDto`)
- **Tests**: `[file].spec.ts` alongside source file

### Import Organization

1. Node.js built-ins (`path`, `http`, `fs`)
2. Third-party packages (`@nestjs/common`, `lodash`, `rxjs`)
3. Relative imports (`./service`, `../dto`)
4. Internal library imports (`@app/common`)

### DTO Patterns

- Request DTOs use `class-validator` decorators (`@IsString()`, `@IsOptional()`, etc.)
- Response DTOs use `@ApiProperty()` from `@nestjs/swagger`
- All requests pass through `ValidationPipe` with `transform: true, whitelist: true`

---

## Key Module Paths

### Feature Modules (`src/`)

| Module               | Path                                             | Description                           |
| -------------------- | ------------------------------------------------ | ------------------------------------- |
| **auth**             | [`src/auth/`](src/auth/)                         | Authentication (OAuth, 2FA, sessions) |
| **users**            | [`src/users/`](src/users/)                       | User profiles and management          |
| **creators**         | [`src/creators/`](src/creators/)                 | Creator settings and dashboards       |
| **achievements**     | [`src/achievements/`](src/achievements/)         | Achievement system                    |
| **challenges**       | [`src/challenges/`](src/challenges/)             | Challenge templates and progress      |
| **events**           | [`src/events/`](src/events/)                     | Event management                      |
| **faqs**             | [`src/faqs/`](src/faqs/)                         | FAQ management                        |
| **files**            | [`src/files/`](src/files/)                       | File upload and management            |
| **health**           | [`src/health/`](src/health/)                     | Health check endpoints                |
| **inventories**      | [`src/inventories/`](src/inventories/)           | User inventory items                  |
| **leaderboards**     | [`src/leaderboards/`](src/leaderboards/)         | Dynamic leaderboards                  |
| **live-streams**     | [`src/live-streams/`](src/live-streams/)         | Stream management (Twitch/Kick)       |
| **lootboxes**        | [`src/lootboxes/`](src/lootboxes/)               | Lootbox system                        |
| **notifications**    | [`src/notifications/`](src/notifications/)       | Real-time notifications               |
| **orders**           | [`src/orders/`](src/orders/)                     | Product order management              |
| **raffle**           | [`src/raffle/`](src/raffle/)                     | Raffle management                     |
| **settings**         | [`src/settings/`](src/settings/)                 | User/creator settings                 |
| **staffs**           | [`src/staffs/`](src/staffs/)                     | Staff management                      |
| **stores**           | [`src/stores/`](src/stores/)                     | Store and product catalog             |
| **streams**          | [`src/streams/`](src/streams/)                   | Stream proxy utilities                |
| **subscriptions**    | [`src/subscriptions/`](src/subscriptions/)       | User subscriptions                    |
| **support-tickets**  | [`src/support-tickets/`](src/support-tickets/)   | Support ticket system                 |
| **transactions**     | [`src/transactions/`](src/transactions/)         | Transaction history                   |
| **waitlist**         | [`src/waitlist/`](src/waitlist/)                 | Waitlist management                   |
| **wallets**          | [`src/wallets/`](src/wallets/)                   | Wallet and balance management         |
| **websockets**       | [`src/websockets/`](src/websockets/)             | WebSocket gateway                     |
| **casinos**          | [`src/casinos/`](src/casinos/)                   | Casino provider integration           |
| **exclusive-offers** | [`src/exclusive-offers/`](src/exclusive-offers/) | Exclusive offers                      |
| **dashboards**       | [`src/dashboards/`](src/dashboards/)             | Dashboard data aggregation            |
| **misc**             | [`src/misc/`](src/misc/)                         | Miscellaneous utilities               |
| **coming-soon**      | [`src/coming-soon/`](src/coming-soon/)           | Coming soon features                  |
| **cloudflare**       | [`src/cloudflare/`](src/cloudflare/)             | Cloudflare image processing           |
| **sendgrid**         | [`src/sendgrid/`](src/sendgrid/)                 | Email service                         |

### Configuration Files

| File                                       | Purpose                                              |
| ------------------------------------------ | ---------------------------------------------------- |
| [`src/main.ts`](src/main.ts)               | Application entry point, bootstrap configuration     |
| [`src/app.module.ts`](src/app.module.ts)   | Root NestJS module, global imports/providers         |
| [`src/sentry.ts`](src/sentry.ts)           | Sentry initialization                                |
| [`package.json`](package.json)             | Dependencies, scripts                                |
| [`docker-compose.yml`](docker-compose.yml) | Local dev services (PostgreSQL, Redis, GCS emulator) |
| [`prisma.config.ts`](prisma.config.ts)     | Prisma configuration                                 |
| [`eslint.config.mjs`](eslint.config.mjs)   | ESLint flat config                                   |
| [`.prettierrc`](.prettierrc)               | Prettier configuration                               |
| [`.env.example`](.env.example)             | Environment variable template                        |

### Database

| Path                                                         | Description                                |
| ------------------------------------------------------------ | ------------------------------------------ |
| [`prisma/schema/`](prisma/schema/)                           | Schema-per-file approach (70+ model files) |
| [`prisma/schema/schema.prisma`](prisma/schema/schema.prisma) | Main Prisma schema configuration           |
| [`prisma/migrations/`](prisma/migrations/)                   | Database migrations                        |
| [`prisma/seed/`](prisma/seed/)                               | Database seeding scripts                   |
| [`prisma/queries/`](prisma/queries/)                         | Generated typed SQL queries                |
| [`prisma/views/`](prisma/views/)                             | Generated SQL views                        |

### Shared Libraries

| Path                                                       | Description                       |
| ---------------------------------------------------------- | --------------------------------- |
| [`libs/common/src/`](libs/common/src/)                     | Shared library source             |
| [`libs/common/src/config/`](libs/common/src/config/)       | ConfigService and validation      |
| [`libs/common/src/prisma/`](libs/common/src/prisma/)       | Prisma service and pool metrics   |
| [`libs/common/src/redis/`](libs/common/src/redis/)         | Redis service and rate limiters   |
| [`libs/common/src/cache/`](libs/common/src/cache/)         | Caching layer with AOP decorators |
| [`libs/common/src/exception/`](libs/common/src/exception/) | Error registry and domain errors  |
| [`libs/common/src/http/`](libs/common/src/http/)           | HTTP module and metrics           |
| [`libs/common/src/shared/`](libs/common/src/shared/)       | Decorators, guards, pipes, utils  |
| [`libs/common/src/crypto/`](libs/common/src/crypto/)       | Cryptr encryption module          |
| [`libs/common/src/metrics/`](libs/common/src/metrics/)     | Prometheus metrics registry       |

### Static Assets & Testing

| Path                         | Description                    |
| ---------------------------- | ------------------------------ |
| [`static/`](static/)         | Static files (logos, etc.)     |
| [`test/`](test/)             | Test files                     |
| [`.github/`](.github/)       | GitHub Actions / workflows     |
| [`.husky/`](.husky/)         | Git hooks configuration        |
| [`.vscode/`](.vscode/)       | VS Code settings               |
| [`@types/`](@types/)         | Custom TypeScript declarations |
| [`cloudflare/`](cloudflare/) | Cloudflare-related scripts     |

---

## Database Schema

### Schema Organization

The project uses **Prisma's schema-per-file** approach with 70+ individual model definitions in [`prisma/schema/`](prisma/schema/).

### Key Entities

| Entity              | Schema File                                                            | Description                                                    |
| ------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| **User**            | [`user.prisma`](prisma/schema/user.prisma)                             | User accounts with multi-provider OAuth                        |
| **CreatorSettings** | [`creator-settings.prisma`](prisma/schema/creator-settings.prisma)     | Creator customization and branding                             |
| **Wallet**          | [`wallet.prisma`](prisma/schema/wallet.prisma)                         | Multi-type wallets (USD, GENERAL, STREAMER, TIME_BASED, WAGER) |
| **Transaction**     | [`transaction.prisma`](prisma/schema/transaction.prisma)               | Financial transaction records                                  |
| **Achievement**     | [`achievements.prisma`](prisma/schema/achievements.prisma)             | Achievement definitions with rarity                            |
| **UserAchievement** | [`achievements-user.prisma`](prisma/schema/achievements-user.prisma)   | User achievement progress                                      |
| **Lootbox**         | [`lootbox.prisma`](prisma/schema/lootbox.prisma)                       | Lootbox definitions                                            |
| **LootboxItem**     | [`lootbox-item.prisma`](prisma/schema/lootbox-item.prisma)             | Items droppable from lootboxes                                 |
| **Store**           | [`store.prisma`](prisma/schema/store.prisma)                           | Store management                                               |
| **StoreProduct**    | [`store-product.prisma`](prisma/schema/store-product.prisma)           | Products within stores                                         |
| **Event**           | [`event.prisma`](prisma/schema/event.prisma)                           | Events (tournaments, streams, raffles)                         |
| **LiveStream**      | [`live-stream.prisma`](prisma/schema/live-stream.prisma)               | Stream records from Twitch/Kick                                |
| **SupportTicket**   | [`support-ticket.prisma`](prisma/schema/support-ticket.prisma)         | Support ticket system                                          |
| **Leaderboard**     | [`leaderboard.prisma`](prisma/schema/leaderboard.prisma)               | Dynamic leaderboards                                           |
| **Subscription**    | [`subscription.prisma`](prisma/schema/subscription.prisma)             | User subscriptions                                             |
| **Challenge**       | [`challenge-template.prisma`](prisma/schema/challenge-template.prisma) | Challenge templates                                            |
| **Notification**    | [`notification.prisma`](prisma/schema/notification.prisma)             | Real-time notifications                                        |

### Database Commands

```bash
# Generate Prisma client
npm run prisma:generate

# Create new migration (development)
npm run prisma:dev

# Create migration (create only, without apply)
npm run prisma:dev:create

# Run migrations in production
npm run prisma:deploy

# Open Prisma Studio (database GUI)
npm run prisma:studio

# Reset database (development only)
npm run prisma:reset

# Seed database
npm run prisma:seed
```

---

## Shared Libraries (`libs/common`)

The `@app/common` package provides cross-cutting concerns:

### Config Service

- [`ConfigService`](libs/common/src/config/config.service.ts) — Type-safe configuration via `@nestjs/config`
- Environment validation with Joi schema
- CORS options, session options, trusted origin validation

### Caching Layer

- **AOP-based caching** with decorators: `@Cacheable()`, `@Invalidate()`
- **Keyv + Redis** backend
- Namespaces: `integrations`, `global`
- [`CacheNamespace`](libs/common/src/cache/constants/namespaces.ts) enum for type safety

### Error Registry

- Domain-specific error files in [`error-domains/`](libs/common/src/exception/error-domains/)
- Error codes follow pattern: `[DOMAIN]_[ERROR_NAME]` (e.g., `AUTH_UNAUTHORIZED_EXCEPTION`)
- 30+ error domains covering all business areas

### Decorators

| Decorator             | Purpose                     | Location                                                                                             |
| --------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `@AdminPermissions()` | Admin role/permission check | [`admin-permissions.decorator.ts`](libs/common/src/shared/decorators/admin-permissions.decorator.ts) |
| `@Staff()`            | Staff role detection        | [`staff.decorator.ts`](libs/common/src/shared/decorators/staff.decorator.ts)                         |
| `@Roles()`            | Role-based access           | [`roles.decorator.ts`](libs/common/src/shared/decorators/roles.decorator.ts)                         |
| `@SkipAuth()`         | Bypass authentication       | [`skip-auth.decorator.ts`](libs/common/src/shared/decorators/skip-auth.decorator.ts)                 |
| `@Skip2FA()`          | Bypass 2FA requirement      | [`skip-2fa.decorator.ts`](libs/common/src/shared/decorators/skip-2fa.decorator.ts)                   |
| `@User()`             | Extract authenticated user  | [`user.decorator.ts`](libs/common/src/shared/decorators/user.decorator.ts)                           |
| `@Cacheable()`        | Cache method result         | [`cacheable.decorator.ts`](libs/common/src/cache/decorators/cacheable.decorator.ts)                  |
| `@Invalidate()`       | Invalidate cached result    | [`invalidate.decorator.ts`](libs/common/src/cache/decorators/invalidate.decorator.ts)                |
| `@Domain()`           | Domain error registration   | [`domain.decorator.ts`](libs/common/src/shared/decorators/domain.decorator.ts)                       |

### Guards

| Guard                       | Purpose                                       |
| --------------------------- | --------------------------------------------- |
| `AuthGuard`                 | Global authentication (default on all routes) |
| `ThrottlerBehindProxyGuard` | Rate limiting behind reverse proxy            |

### Redis Services

- **Connection pooling** with configurable options
- **Rate limiter** via [`api.limiter.ts`](libs/common/src/redis/limiter/api.limiter.ts)
- **Distributed locking** via MurLock integration

---

## Environment & Deployment

### Prerequisites

- Node.js v22 or v24
- PostgreSQL v14+
- Redis v6+
- Google Cloud Storage bucket (for file uploads)

### Local Development

```bash
# Install dependencies
npm install

# Copy environment
cp .env.example .env

# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:deploy

# Start development server (watch mode)
npm run start:dev

# Build production
npm run build

# Start production
npm start
```

### Docker Compose

```bash
# Start local services (PostgreSQL, Redis, GCS emulator)
docker-compose up -d
```

### Production Roles

The application supports **single-purpose deployments**:

| Role       | `APP_ROLE`      | Description                                  |
| ---------- | --------------- | -------------------------------------------- |
| **Web**    | `web` (default) | HTTP + WebSocket, no background workers      |
| **Worker** | `worker`        | BullMQ workers, schedulers, stream consumers |

### Health Checks & Monitoring

- **Health endpoint**: Standard NestJS health checks (`/health`)
- **Swagger UI**: `/swagger` (development only)
- **Bull Board**: `/jobs` (requires auth + developer role + 2FA)
- **Prometheus metrics**: Separate port (`METRICS_PORT`), scraped by GMP collector sidecar

### Key Environment Variables

| Category           | Variables                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core**           | `NODE_ENV`, `PORT`, `SEED_ENABLED`                                                                                                                                              |
| **Database**       | `DATABASE_URL`, `DATABASE_DIRECT_URL`, `DATABASE_POOL_SIZE`, `REDIS_URL`                                                                                                        |
| **Auth**           | `JWT_SECRET`, `SESSION_SECRET`, `USER_DATA_SECRET`                                                                                                                              |
| **OAuth**          | `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `TWITCH_CLIENT_ID`, `TWITCH_SECRET`, `KICK_CLIENT_ID`, `KICK_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_SECRET`, `STEAM_API_KEY` |
| **Storage**        | `GOOGLE_CLOUD_STORAGE_BUCKET_NAME`, `GOOGLE_CLOUD_STORAGE_JSON_CREDENTIALS`                                                                                                     |
| **Email**          | `SENDGRID_API_KEY`, `SENDGRID_FROM_EMAIL`, `SENDGRID_*_TEMPLATE_ID`                                                                                                             |
| **Monitoring**     | `SENTRY_DSN`, `SENTRY_TRACES_SAMPLE_RATE`, `SENTRY_ENABLE_LOGS`                                                                                                                 |
| **Infrastructure** | `CLOUDFLARE_ZONE_ID`, `CLOUDFLARE_API_TOKEN`, `CONSUMER_COUNT`                                                                                                                  |
| **Stream Proxy**   | `STREAM_PROXY_HMAC_SECRET`, `STREAM_PROXY_ADMIN_TOKEN`, `STREAM_PROXY_ORIGIN`                                                                                                   |

---

## AI Agent Permission Matrix

This section defines what actions AI agents can perform autonomously versus what requires explicit user confirmation.

### Autonomy Level Definitions

| Symbol | Level      | Description                         |
| ------ | ---------- | ----------------------------------- |
| **A**  | Autonomous | AI can execute without confirmation |
| **C**  | Confirmed  | AI must ask user before executing   |
| **P**  | Prohibited | AI cannot do this; human-only       |

### Permission Matrix

#### Code Changes

| Action                           | Level | Notes                                       |
| -------------------------------- | ----- | ------------------------------------------- |
| Add new feature modules          | **C** | Requires architectural review               |
| Modify existing service logic    | **C** | Business logic changes need review          |
| Fix bugs in existing code        | **A** | If root cause is clear and fix is localized |
| Update DTOs (requests/responses) | **A** | As long as types remain compatible          |
| Add new controller endpoints     | **C** | API surface changes need approval           |
| Modify guards or interceptors    | **C** | Affects global security/behavior            |
| Refactor existing code           | **A** | Preserving behavior, improving readability  |
| Update import statements         | **A** | As part of other changes                    |
| Change dependency versions       | **C** | May introduce breaking changes              |

#### Database & Migrations

| Action                        | Level | Notes                           |
| ----------------------------- | ----- | ------------------------------- |
| Create new Prisma schema file | **C** | Schema changes are irreversible |
| Modify existing Prisma models | **C** | May affect migrations and data  |
| Generate migrations           | **C** | Must review migration SQL       |
| Run migrations                | **P** | Human-only; destructive risk    |
| Seed data                     | **C** | May affect test/production data |
| Query database directly       | **A** | Read-only queries for analysis  |

#### Configuration & Environment

| Action                        | Level | Notes                         |
| ----------------------------- | ----- | ----------------------------- |
| Update `.env.example`         | **C** | Affects deployment docs       |
| Modify `docker-compose.yml`   | **C** | Affects local dev environment |
| Update `package.json` scripts | **A** | Non-breaking script additions |
| Change ESLint/Prettier rules  | **C** | Affects all code              |
| Update NestJS module imports  | **C** | Affects application structure |

#### Documentation

| Action                         | Level | Notes                               |
| ------------------------------ | ----- | ----------------------------------- |
| Update `README.md`             | **A** | Documentation improvements          |
| Update `AGENTS.md`             | **A** | Including this file                 |
| Add JSDoc comments             | **A** | Code documentation                  |
| Create new documentation files | **A** | In `docs/` directory                |
| Update API documentation       | **A** | As long as it matches existing code |

#### Testing

| Action                          | Level | Notes                          |
| ------------------------------- | ----- | ------------------------------ |
| Add new unit tests              | **A** | For existing or new code       |
| Fix broken tests                | **A** | If test failure cause is clear |
| Modify test infrastructure      | **C** | Affects test execution         |
| Update test coverage thresholds | **C** | Affects CI gates               |

#### Deployment & DevOps

| Action                       | Level | Notes                        |
| ---------------------------- | ----- | ---------------------------- |
| Modify Docker configuration  | **P** | Deployment infrastructure    |
| Update CI/CD pipelines       | **P** | Deployment automation        |
| Deploy to environments       | **P** | Human-only deployment        |
| Rotate secrets/keys          | **P** | Security-sensitive operation |
| Manage environment variables | **P** | Security-sensitive operation |

#### Analysis & Read-Only Operations

| Action                 | Level | Notes                      |
| ---------------------- | ----- | -------------------------- |
| Read any file          | **A** | Analysis and understanding |
| Run linter/formatter   | **A** | Pre-commit checks          |
| Run tests              | **A** | Verify changes             |
| Analyze code structure | **A** | For documentation          |
| Search for patterns    | **A** | Code exploration           |
| Generate reports       | **A** | For user review            |

### Safety Rules (Always Enforced)

1. **Never commit or push code** without explicit user confirmation
2. **Never modify production database** or run migrations without confirmation
3. **Never expose secrets, keys, or credentials** in output or commits
4. **Never change authentication or authorization logic** without explicit confirmation
5. **Always review generated migrations** before approval
6. **Always preserve backward compatibility** for public API endpoints
7. **Always run linter and tests** after code changes
8. **Never update production dependencies** without version review

### Recommended AI Workflow

```
1. ANALYZE → Read files, understand context, propose changes
2. PROPOSE → Present changes to user with explanation
3. CONFIRM → Wait for user approval (for "C" level actions)
4. IMPLEMENT → Apply changes autonomously (for "A" level actions)
5. VERIFY → Run linter, tests, validate changes
6. REPORT → Summarize what was done
```
