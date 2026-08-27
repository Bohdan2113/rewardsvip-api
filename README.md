# Rewards VIP API

**Rewards VIP** is a comprehensive backend API built with NestJS for managing user engagement, rewards, and content creation features. The system provides functionalities for creators, users, and administrators to interact through various engagement mechanisms including challenges, raffles, lootboxes, events, live streams, and more.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)

## ✨ Features

### Core Capabilities

- **User Management**: Authentication via Discord, Google, Steam, Twitch, Kick OAuth; session-based auth; 2FA (TOTP/email); user profiles and statistics tracking
- **Creator Platform**: Creator dashboards, staff management, custom branding, and content controls
- **Rewards System**: Achievements with rarity tiers, lootboxes with items, and raffle management
- **Challenges**: Custom challenge templates with progress tracking and challenge chains
- **Store System**: Multi-store management, product catalog, categories, favorites, and order processing
- **Live Streams**: Stream management from Twitch/Kick, real-time chat, leaderboards, and watch tracking
- **Events**: Event creation and management for tournaments, streams, and raffles
- **Support System**: Ticket management with categories, priorities, and staff assignment
- **Wallet System**: Multi-type wallets (USD, GENERAL, STREAMER, TIME_BASED, WAGER) with transaction history
- **Notifications**: Real-time notifications via WebSockets with email fallback via SendGrid
- **Leaderboards**: Dynamic leaderboards with records, prizes, and exclusions
- **Casino Integration**: Casino provider connections, wager tracking, and referrals
- **Inventory System**: User inventory items management
- **Subscription System**: User subscriptions with referral tracking and statistics

### Technology Highlights

- Real-time WebSocket support with Redis adapter
- BullMQ-based job queues for background processing with Bull Board UI at `/jobs`
- Redis caching for performance optimization
- Prisma ORM with PostgreSQL database
- Sentry integration for error tracking and profiling
- Swagger/OpenAPI documentation
- Rate limiting and security middleware
- File upload handling with Google Cloud Storage
- Multi-provider stream integration (Twitch, Kick)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        API Layer (Controllers)                  │
│  Public  │  User  │  Creator  │  Admin  │  Common               │
└─────────────────────────────────────────────────────────────────┘
                               │
┌─────────────────────────────┼───────────────────────────────────┐
│                    Service Layer (Business Logic)               │
│  Auth  │  Users  │  Creators  │  Rewards  │  Content  │  More   │
└─────────────────────────────┼───────────────────────────────────┘
                               │
┌─────────────────────────────┼───────────────────────────────────┐
│              Data Layer (Prisma ORM + Redis)                   │
│  PostgreSQL  │  Redis  │  BullMQ  │  GCS  │  WebSockets   │ More│
└─────────────────────────────┴───────────────────────────────────┘
```

## 🛠️ Tech Stack

### Core Framework

- **NestJS** (v11) - Progressive Node.js framework for building efficient and scalable server-side applications
- **TypeScript** (v5.9) - Strict typing and modern JavaScript features
- **Node.js** - Runtime environment (v22 || v24)

### Database & Storage

- **PostgreSQL** (v14+) - Primary database with Prisma ORM (v7.8)
- **Redis** (v6+) - Caching, sessions, rate limiting, and pub/sub for WebSockets
- **Google Cloud Storage** - Object storage for files
- **BullMQ** - Job queue for background processing with Bull Board UI
- **Cloudflare** - Image processing and optimization

### Authentication & Security

- **Passport.js** - Authentication middleware with multiple providers:
  - Discord OAuth
  - Google OAuth
  - Steam OAuth
  - Twitch OAuth
  - Kick OAuth
  - Local (email/password)
- **JWT** - Token-based authentication
- **Cookie-based sessions** - Session management with Redis store
- **Helmet** - HTTP security headers
- **Rate limiting** - Throttling protection with Redis storage
- **2FA Support** - TOTP and email-based two-factor authentication

### Monitoring & Observability

- **Sentry** - Error tracking and performance monitoring with profiling
- **Pino** - Structured logging
- **Swagger** - API documentation at `/api-docs`
- **Prometheus** - Metrics collection
- **Bull Board** - Job queue monitoring at `/jobs`

### Third-Party Integrations

- **SendGrid** - Transactional email delivery
- **Twitch/Twurple** - Twitch stream integration (chat, API)
- **Kick** - Kick platform integration (chat, API)
- **Firebase** - Additional services

### Development Tools

- **Doppler** - Configuration management (optional)
- **Docker** - Containerization
- **ESLint + Prettier** - Code quality and formatting
- **Vitest** - Unit testing
- **Husky + lint-staged** - Git hooks

## 🚀 Getting Started

### Prerequisites

- Node.js v22 or v24
- PostgreSQL database (v14+)
- Redis server (v6+)
- Google Cloud Storage bucket (for file uploads)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd rewards-vip-api

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Configure environment variables (see .env.example)
```

### Development

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:deploy

# Start development server with hot reload
npm run start:dev

# Build the application
npm run build

# Start production server
npm start
```

### Database Operations

```bash
# Generate Prisma client
npm run prisma:generate

# Create new migration (development)
npm run prisma:dev:create

# Run migrations in dev mode
npm run prisma:dev

# Run migrations in production
npm run prisma:deploy

# Open Prisma Studio (database GUI)
npm run prisma:studio

# Reset database (dev only)
npm run prisma:reset

# Seed database
npm run prisma:seed
```

## 📁 Project Structure

```
rewards-vip-api/
├── src/                              # Application source code
│   ├── [module]/                     # Feature modules
│   │   ├── controllers/              # API controllers
│   │   ├── services/                 # Business logic services
│   │   ├── dto/                      # Data Transfer Objects
│   │   │   ├── requests/             # Request DTOs
│   │   │   │   ├── body/            # Request body DTOs
│   │   │   │   ├── params/          # Path/query param DTOs
│   │   │   │   └── query/           # Query DTOs
│   │   │   └── responses/           # Response DTOs
│   │   ├── guards/                   # Auth guards
│   │   ├── strategies/               # Passport strategies
│   │   └── [module].module.ts       # NestJS module definition
│   ├── app.module.ts                 # Root application module
│   ├── main.ts                       # Application entry point
│   └── sentry.ts                     # Sentry configuration
├── prisma/                           # Database configuration
│   ├── schema/                       # Prisma schema files (per entity)
│   └── migrations/                   # Database migrations
├── libs/                             # Shared libraries
│   └── common/                       # Common utilities and modules
├── static/                           # Static assets
├── .env.example                      # Environment variables template
├── Dockerfile                        # Docker configuration
├── docker-compose.yml                # Docker Compose configuration
├── package.json                      # Project dependencies
└── README.md                         # This file
```

### Module Organization

Each feature module follows a consistent structure:

```
src/[module]/
├── [module].module.ts                # NestJS module
├── controllers/                      # API endpoints
│   ├── [module].[role].controller.ts
├── services/                         # Business logic
│   ├── [module].[role].service.ts
└── dto/                              # Data Transfer Objects
    ├── requests/                     # Request DTOs
    └── responses/                    # Response DTOs
```

### Available Modules

| Module             | Description                                   |
| ------------------ | --------------------------------------------- |
| `auth`             | Authentication (Discord, Google, Steam, etc.) |
| `users`            | User profiles and management                  |
| `creators`         | Creator settings and dashboards               |
| `achievements`     | Achievement system                            |
| `challenges`       | Challenge templates and progress tracking     |
| `events`           | Event creation and management                 |
| `faqs`             | FAQ management                                |
| `files`            | File upload and management                    |
| `health`           | Health check endpoints                        |
| `inventories`      | User inventory items                          |
| `leaderboards`     | Dynamic leaderboards                          |
| `live-streams`     | Stream management (Twitch/Kick)               |
| `lootboxes`        | Lootbox system and items                      |
| `notifications`    | Real-time notifications                       |
| `orders`           | Product order management                      |
| `raffle`           | Raffle management                             |
| `settings`         | User/creator settings                         |
| `staffs`           | Staff management                              |
| `stores`           | Store and product catalog                     |
| `streams`          | Stream proxy utilities                        |
| `subscriptions`    | User subscriptions                            |
| `support-tickets`  | Support ticket system                         |
| `transactions`     | Transaction history                           |
| `users`            | User management                               |
| `waitlist`         | Waitlist management                           |
| `wallets`          | Wallet and balance management                 |
| `websockets`       | WebSocket gateway                             |
| `casinos`          | Casino provider integration                   |
| `exclusive-offers` | Exclusive offers management                   |
| `dashboards`       | Dashboard data aggregation                    |
| `misc`             | Miscellaneous utilities                       |
| `coming-soon`      | Coming soon features                          |

## 📖 API Documentation

The API documentation is automatically generated using Swagger/OpenAPI.

### Accessing Documentation

- **Swagger UI**: `http://localhost:4000/api-docs` (development mode)
- **JSON Document**: `http://localhost:4000/api-docs-json`
- **Bull Board (Jobs UI)**: `http://localhost:4000/jobs`

### API Endpoint Structure

Endpoints follow the pattern:

```
/{scope}/[module]/[resource]
```

### Scope Prefixes

| Scope       | Description       | Access Level           |
| ----------- | ----------------- | ---------------------- |
| `/common`   | Shared endpoints  | Mix of public/auth     |
| `/public`   | Public endpoints  | Anyone                 |
| `/users`    | User endpoints    | Authenticated users    |
| `/creators` | Creator endpoints | Authenticated creators |
| `/admin`    | Admin endpoints   | Admin users            |

## 🗄️ Database Schema

The database schema is managed using Prisma ORM. All schema definitions are located in `prisma/schema/`.

### Key Entities

- **User** - User accounts with multi-provider OAuth authentication
- **CreatorSettings** - Creator profile customization and branding
- **Wallet** - Multi-type wallets (USD, GENERAL, STREAMER, TIME_BASED, WAGER)
- **Transaction** - Financial transaction records
- **Achievement** - Achievement definitions with rarity
- **UserAchievement** - User achievement progress
- **Lootbox** - Lootbox definitions with items
- **LootboxItem** - Items that can be dropped from lootboxes
- **Store** - Store management
- **StoreProduct** - Products within stores
- **Event** - Events (tournaments, streams, raffles)
- **LiveStream** - Stream records from Twitch/Kick
- **SupportTicket** - Support ticket system
- **Leaderboard** - Dynamic leaderboards
- **Subscription** - User subscriptions
- **Challenge** - Challenge templates and progress

### Schema Files

- [`prisma/schema/`](prisma/schema/) - Individual Prisma model definitions
- [`prisma/schema/schema.prisma`](prisma/schema/schema.prisma) - Main schema configuration

## 🚢 Deployment

### Docker Deployment

```bash
# Build Docker image
docker build -t rewards-vip-api .

# Run Docker container
docker run -p 4000:4000 \
  --env-file .env \
  rewards-vip-api
```

### Production Environment

The application is designed to run in production with the following requirements:

- PostgreSQL database (v14+)
- Redis server (v6+)
- Google Cloud Storage bucket
- Sentry project for error tracking
- SendGrid account for transactional email

### Environment Requirements

- PostgreSQL database (v14+)
- Redis server (v6+)
- Google Cloud Storage bucket for file storage
- Sentry project for error tracking
- SendGrid account for transactional email

## ⚙️ Environment Variables

See `.env.example` for the complete list of environment variables.

### Core Configuration

| Variable         | Description                                 |
| ---------------- | ------------------------------------------- |
| `NODE_ENV`       | Environment (development, production, test) |
| `PORT`           | Application port (default: 4000)            |
| `DATABASE_URL`   | PostgreSQL connection string                |
| `REDIS_URL`      | Redis connection string                     |
| `SESSION_SECRET` | Session encryption secret                   |
| `JWT_SECRET`     | JWT signing secret                          |

### Authentication

| Variable                | Description                 |
| ----------------------- | --------------------------- |
| `DISCORD_CLIENT_ID`     | Discord OAuth client ID     |
| `DISCORD_CLIENT_SECRET` | Discord OAuth client secret |
| `TWITCH_CLIENT_ID`      | Twitch OAuth client ID      |
| `TWITCH_SECRET`         | Twitch OAuth secret         |
| `KICK_CLIENT_ID`        | Kick OAuth client ID        |
| `KICK_CLIENT_SECRET`    | Kick OAuth secret           |
| `GOOGLE_CLIENT_ID`      | Google OAuth client ID      |
| `GOOGLE_SECRET`         | Google OAuth secret         |
| `STEAM_API_KEY`         | Steam API key               |

### Third-Party Services

| Variable                                | Description                     |
| --------------------------------------- | ------------------------------- |
| `GOOGLE_CLOUD_STORAGE_BUCKET_NAME`      | GCS bucket name                 |
| `GOOGLE_CLOUD_STORAGE_JSON_CREDENTIALS` | GCS service account credentials |
| `SENTRY_DSN`                            | Sentry DSN for error tracking   |
| `SENDGRID_API_KEY`                      | SendGrid API key                |
| `SENDGRID_FROM_EMAIL`                   | Verified sender email           |
| `CLOUDFLARE_ZONE_ID`                    | Cloudflare zone ID              |
| `CLOUDFLARE_API_TOKEN`                  | Cloudflare API token            |

## 🤝 Contributing

1. Create a feature branch from `main`
2. Follow the existing code style
3. Add tests for new functionality
4. Ensure all tests pass: `npm test`
5. Update documentation as needed
6. Submit a pull request

## 📄 License

This project is proprietary and confidential. Unauthorized copying and distribution is strictly prohibited.

## 📞 Support

For support, contact the development team or create a ticket in the support system.
