# Rewards VIP API Documentation

This document provides comprehensive API documentation for the Rewards VIP system.

## 📋 Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [API Structure](#api-structure)
- [Endpoints](#endpoints)
  - [Health Check](#health-check)
  - [Authentication](#authentication-endpoints)
  - [Users](#users)
  - [Creators](#creators)
  - [Lootboxes](#lootboxes)
  - [Raffles](#raffles)
  - [Store Products](#store-products)
  - [Events](#events)
  - [Live Streams](#live-streams)
  - [Wallets](#wallets)
  - [Notifications](#notifications)
  - [Support Tickets](#support-tickets)
  - [Achievements](#achievements)
  - [Leaderboards](#leaderboards)
  - [Admin Endpoints](#admin-endpoints)
- [Data Models](#data-models)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Real-time WebSockets](#real-time-websockets)
- [Testing](#testing)

## 🔍 Overview

The Rewards VIP API is a RESTful API built with NestJS v11 that provides endpoints for managing:

- **Users**: Authentication (OAuth, session-based, 2FA), profiles, and statistics
- **Creators**: Creator dashboards, settings, and content management
- **Rewards**: Achievements, lootboxes, raffles, inventory, and exclusive offers
- **Content**: Events, challenges, FAQs, and live streams
- **Commerce**: Store products, orders, and subscriptions
- **Support**: Support tickets and customer service
- **Wallets**: Multi-type wallet system (USD, GENERAL, STREAMER, TIME_BASED, WAGER) and transactions
- **Casino**: Casino provider integration, wagers, and referrals

## 🔐 Authentication

### Session-based Authentication

The API uses cookie-based sessions with Express session middleware for state management.

**Session Cookie**: `connect.sid`

### OAuth 2.0 Providers

The API supports multiple OAuth providers for user authentication:

| Provider | Scope                    | Authorization URL            |
| -------- | ------------------------ | ---------------------------- |
| Discord  | `identify email`         | `/common/auth/login/discord` |
| Google   | Varies                   | `/common/auth/login/google`  |
| Steam    | OpenID                   | `/common/auth/login/steam`   |
| Twitch   | `user:read:email openid` | `/common/auth/login/twitch`  |
| Kick     | `user:read`              | `/common/auth/login/kick`    |

### Authentication Flow

1. **OAuth Login**: Redirect user to provider-specific OAuth URL (e.g., `/common/auth/login/discord`)
2. **Provider Authentication**: User authenticates with the OAuth provider
3. **Callback Handling**: Provider redirects back with authorization code
4. **Session Creation**: Application creates session and sets `connect.sid` cookie
5. **Authenticated Requests**: Subsequent requests include session cookie automatically

### 2FA Support

The API supports two-factor authentication:

- **TOTP (Time-based One-Time Password)**: Using authenticator apps
- **Email-based 2FA**: Verification codes sent via email

### Authentication Headers

| Header   | Description    | Example               |
| -------- | -------------- | --------------------- |
| `Cookie` | Session cookie | `connect.sid=s%3A...` |

## 📐 API Structure

### Base URL

```
http://localhost:4000/api/v1
```

### Endpoint Naming Convention

```
/{scope}/{module}/{action}
```

### Scope Prefixes

| Prefix     | Description       | Access Level           | Controller Pattern                                   |
| ---------- | ----------------- | ---------------------- | ---------------------------------------------------- |
| `/public`  | Public endpoints  | Anyone (no auth)       | `*@SkipAuth()*`                                      |
| `/user`    | User endpoints    | Authenticated users    | `*@AuthGuard* + *@AllowedRoles([UserRole.USER])*`    |
| `/creator` | Creator endpoints | Authenticated creators | `*@AuthGuard* + *@AllowedRoles([UserRole.CREATOR])*` |
| `/admin`   | Admin endpoints   | Admin users            | `*@AuthGuard* + *@AllowedRoles([UserRole.ADMIN])*`   |
| `/common`  | Shared endpoints  | Varies by endpoint     | Per-endpoint decorators                              |

### Action Patterns

| Pattern          | Description              | Example                                 |
| ---------------- | ------------------------ | --------------------------------------- |
| `/`              | Default list endpoint    | `/public/creators/`                     |
| `/:id`           | Get by ID                | `/public/creators/:creatorId`           |
| `/all`           | List all with pagination | `/public/lootboxes/all`                 |
| `/one/:id`       | Get single item by ID    | `/public/lootboxes/one/:lootboxId`      |
| `/by-slug/:slug` | Get by slug              | `/public/creators/by-slug/:creatorSlug` |

### Example Endpoint Structure

```
GET    /public/creators/              # Public creators list
GET    /public/creators/:creatorId    # Get creator by ID
GET    /public/creators/by-slug/:slug # Get creator by slug
GET    /user/wallet/all               # User's wallets (authenticated)
GET    /admin/users/all               # Admin users list (admin only)
```

## 🔌 Endpoints

### Health Check

> All health endpoints are public and do not require authentication.

#### GET `/common/health/check`

Full health check including database and Redis connectivity.

**Headers**:

| Header                      | Required | Description        |
| --------------------------- | -------- | ------------------ |
| `x-rewardsvip-health-token` | Yes      | Health check token |

**Response**: `200 OK`

```json
{
  "status": "ok",
  "info": {
    "database": { "status": "up" },
    "redis": { "status": "up" }
  }
}
```

#### GET `/common/health/ready`

Readiness check (for Kubernetes/liveness probes).

**Response**: `200 OK`

#### GET `/common/health/live`

Liveness check.

**Response**: `200 OK`

---

### Authentication Endpoints

> All authentication endpoints are public (`@SkipAuth()`).

#### POST `/common/auth/register`

Register a new user with username/password.

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response**: `200 OK` (sets session cookie)

#### POST `/common/auth/login`

Login via email/password.

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "email": "string",
  "password": "string"
}
```

**Response**: `200 OK` (sets session cookie)

#### POST `/common/auth/logout`

Logout current session.

**Scope**: User

**Request Body**: Empty

**Response**: `200 OK` (clears session cookie)

#### GET `/common/auth/login/:provider`

Initiate OAuth login for a provider.

**Available Providers**: `discord`, `google`, `steam`, `twitch`, `kick`

**Response**: Redirect to OAuth provider

#### POST `/common/auth/login/oauth/init-token`

Initialize OAuth token with state parameter.

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "provider": "DISCORD | GOOGLE | STEAM | TWITCH | KICK"
}
```

**Response**:

```json
{
  "data": {
    "token": "random-state-token"
  }
}
```

#### POST `/common/auth/login/oauth/apply-token`

Apply OAuth token and complete authentication.

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "token": "state-token-from-init"
}
```

**Response**: Redirect to application

#### POST `/common/auth/exists`

Check if username or email exists.

**Rate Limit**: 30 requests per 1 minute

**Request Body**:

```json
{
  "username": "string",
  "email": "string"
}
```

**Response**:

```json
{
  "data": {
    "usernameExists": false,
    "emailExists": false
  }
}
```

#### POST `/common/auth/reset-password/send`

Send reset password link to email.

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "email": "string"
}
```

#### POST `/common/auth/reset-password/confirm`

Confirm password reset using link from email.

**Request Body**:

```json
{
  "token": "string",
  "password": "string"
}
```

---

### 2FA Endpoints

> All 2FA endpoints require authentication.

#### GET `/common/auth/two-factor/topt/setup`

Setup TOTP 2FA.

**Scope**: User

**Response**:

```json
{
  "data": {
    "qrCodeUrl": "https://chart.googleapis.com/...",
    "secret": "BASE32SECRET",
    "backupCodes": ["CODE1", "CODE2", ...]
  }
}
```

#### POST `/common/auth/two-factor/topt/enable`

Enable TOTP 2FA.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "code": "6-digit-TOTP-code"
}
```

#### POST `/common/auth/two-factor/topt/disable`

Disable TOTP 2FA.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "code": "6-digit-TOTP-code"
}
```

#### POST `/common/auth/two-factor/topt/verify`

Verify TOTP 2FA code.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "code": "6-digit-TOTP-code"
}
```

#### POST `/common/auth/two-factor/topt/verify-backup`

Verify TOTP 2FA using backup code.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "backupCode": "backup-code-from-setup"
}
```

#### POST `/common/auth/two-factor/topt/disable-by-backup`

Disable TOTP 2FA using backup code.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "backupCode": "backup-code-from-setup"
}
```

#### POST `/common/auth/two-factor/email/send`

Send email 2FA code.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

#### POST `/common/auth/two-factor/email/enable`

Enable email 2FA.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "code": "verification-code"
}
```

#### POST `/common/auth/two-factor/email/disable`

Disable email 2FA.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "code": "verification-code"
}
```

#### POST `/common/auth/two-factor/email/verify`

Verify email 2FA code.

**Scope**: User | Admin | Creator

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "code": "verification-code"
}
```

---

### OAuth Management Endpoints

> All OAuth management endpoints require authentication.

#### POST `/common/auth/login/:provider/disconnect`

Disconnect OAuth provider from account.

**Scope**: User | Admin | Creator

**Available Providers**: `discord`, `kick`, `steam`, `twitch`, `google`

**Response**:

```json
{
  "data": {
    "success": true
  }
}
```

---

### Users

#### GET `/user/users/my-profile`

Get current user profile.

**Scope**: User

**Response**:

```json
{
  "data": {
    "id": "uuid",
    "username": "string",
    "email": "string",
    "emailVerified": true,
    "avatarUrl": "https://...",
    "roles": ["USER"],
    "adminPermissions": [],
    "isApproved": true,
    "isOnline": false,
    "isLive": false,
    "experiencePoints": "0",
    "experienceLevel": 1,
    "twoFactorEnabled": false,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLoginAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### PATCH `/user/users/my-profile`

Update user profile.

**Scope**: User

**Content-Type**: `multipart/form-data`

**Request Body**:

| Field      | Type   | Description      |
| ---------- | ------ | ---------------- |
| `username` | string | New username     |
| `avatar`   | File   | New avatar image |

**Response**: Updated user profile

#### DELETE `/user/users/my-profile`

Delete user profile.

**Scope**: User

**Response**: Deleted user profile (session destroyed)

#### GET `/user/users/my-profile/statistic`

Get current user statistics.

**Scope**: User

**Response**:

```json
{
  "data": {
    "totalWins": 0,
    "totalLosses": 0,
    "totalEarned": "0.00",
    "raffleEntries": 0,
    "lootboxesOpened": 0
  }
}
```

#### PATCH `/user/users/my-profile/change-password`

Change user password.

**Scope**: User

**Request Body**:

```json
{
  "currentPassword": "string",
  "newPassword": "string"
}
```

**Response**: Updated user profile

#### POST `/user/users/my-profile/email/change/request`

Request email change.

**Scope**: User

**Rate Limit**: 10 requests per 1 minute

**Request Body**:

```json
{
  "email": "new-email@example.com"
}
```

**Description**: If current email is verified, a confirmation link is sent to the old email. If unverified, the change is applied immediately and a verification link is sent to the new email.

#### POST `/user/users/my-profile/verify-email/send`

Send verification link to email.

**Scope**: User

**Rate Limit**: 10 requests per 1 minute

#### POST `/user/users/my-profile/verify-email/confirm`

Confirm email verification using link from email.

**Public** (no authentication required)

**Request Body**:

```json
{
  "token": "verification-token-from-email"
}
```

#### POST `/user/users/sessions/close`

Close user sessions.

**Scope**: User

**Request Body**:

```json
{
  "excludeCurrentSession": true
}
```

---

### Creators

#### GET `/public/creators/`

List all creators with pagination.

**Public** (no authentication required)

**Query Parameters**:

| Parameter   | Type    | Default | Description           |
| ----------- | ------- | ------- | --------------------- |
| `page`      | integer | 1       | Page number           |
| `limit`     | integer | 20      | Items per page        |
| `search`    | string  | -       | Search query          |
| `sortBy`    | string  | -       | Sort field            |
| `sortOrder` | string  | asc     | Sort order (asc/desc) |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "siteSlug": "string",
      "siteTitle": "string",
      "siteDescription": "string",
      "sitePrimaryColor": "#00AEFF",
      "socialLinks": {
        "kickUrl": "https://kick.com/creator",
        "twitchUrl": "https://twitch.tv/creator",
        "discordUrl": "https://discord.gg/creator"
      },
      "banners": {
        "siteIconUrl": "https://...",
        "siteWallpaperUrl": "https://...",
        "siteBannerUrl": "https://..."
      },
      "blocks": [
        {
          "title": "Block Title",
          "subtitle": "Block Subtitle",
          "iconUrl": "https://..."
        }
      ],
      "isApproved": true,
      "isOnline": true,
      "isLive": false,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

#### GET `/public/creators/:creatorId`

Get creator by ID.

**Public** (no authentication required)

**Response**: Creator object (same structure as list)

#### GET `/public/creators/by-slug/:creatorSlug`

Get creator by site slug.

**Public** (no authentication required)

**Response**: Creator object (same structure as list)

#### GET `/public/creators/by-slug/:creatorSlug/metadata`

Get creator metadata by site slug.

**Public** (no authentication required)

**Response**:

```json
{
  "data": {
    "siteSlug": "string",
    "siteTitle": "string",
    "siteDescription": "string",
    "sitePrimaryColor": "#00AEFF",
    "banners": {
      "siteIconUrl": "https://...",
      "siteWallpaperUrl": "https://...",
      "siteBannerUrl": "https://..."
    },
    "blocks": [
      {
        "title": "Block Title",
        "subtitle": "Block Subtitle",
        "iconUrl": "https://..."
      }
    ]
  }
}
```

---

### Lootboxes

#### GET `/public/lootboxes/all`

List all available lootboxes.

**Public** (no authentication required)

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Lootbox Title",
      "description": "Lootbox description",
      "slug": "lootbox-slug",
      "imageUrl": "https://...",
      "price": "10.00",
      "currency": "USDT",
      "marks": ["FEATURED", "POPULAR", "NEW"],
      "items": [
        {
          "id": "uuid",
          "title": "Item Title",
          "rarity": "common",
          "value": "10.00",
          "imageUrl": "https://..."
        }
      ]
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

#### GET `/public/lootboxes/one/by-id/:lootboxId`

Get lootbox by ID.

**Public** (no authentication required)

**Response**: Lootbox object (same structure as list)

#### GET `/public/lootboxes/one/by-slug/:lootboxSlug`

Get lootbox by slug.

**Public** (no authentication required)

**Response**: Lootbox object (same structure as list)

#### GET `/public/lootboxes/open-history/all`

Get user's lootbox opening history.

**Scope**: User

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "lootboxId": "uuid",
      "lootboxTitle": "Lootbox Title",
      "openedItems": [
        {
          "id": "uuid",
          "title": "Item Title",
          "rarity": "rare",
          "value": "50.00"
        }
      ],
      "totalValue": "50.00",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

#### GET `/public/lootboxes/top-history/all`

Get top lootbox openings by value.

**Scope**: User

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**: Same as open-history/all

#### GET `/public/lootboxes/open-history/one/:historyId`

Get specific lootbox opening history.

**Public** (no authentication required)

**Response**: Single history object

---

### Raffles

#### GET `/public/raffle/all/:storeSlug`

List all raffles in a store.

**Public** (no authentication required)

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Raffle Title",
      "description": "Raffle description",
      "slug": "raffle-slug",
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-10T00:00:00.000Z",
      "ticketPrice": "10.00",
      "totalTickets": 1000,
      "soldTickets": 500,
      "prize": {
        "title": "Prize Title",
        "value": "1000.00"
      },
      "status": "ACTIVE"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 20,
    "totalPages": 1
  }
}
```

#### GET `/public/raffle/one/:storeSlug/:raffleSlug`

Get raffle by slug.

**Public** (no authentication required)

**Response**:

```json
{
  "data": {
    "id": "uuid",
    "title": "Raffle Title",
    "description": "Raffle description",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-01-10T00:00:00.000Z",
    "ticketPrice": "10.00",
    "totalTickets": 1000,
    "soldTickets": 500,
    "prize": {
      "title": "Prize Title",
      "value": "1000.00"
    },
    "status": "ACTIVE"
  }
}
```

---

### Store Products

#### GET `/public/product-manage/all`

List all store products with pagination.

**Public** (no authentication required)

**Query Parameters**:

| Parameter    | Type    | Default | Description        |
| ------------ | ------- | ------- | ------------------ |
| `page`       | integer | 1       | Page number        |
| `limit`      | integer | 20      | Items per page     |
| `storeId`    | string  | -       | Filter by store    |
| `categoryId` | string  | -       | Filter by category |
| `search`     | string  | -       | Search query       |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Product Title",
      "description": "Product description",
      "slug": "product-slug",
      "price": "100.00",
      "currency": "USDT",
      "imageUrl": "https://...",
      "stock": 100,
      "isAvailable": true,
      "store": {
        "id": "uuid",
        "slug": "store-slug",
        "title": "Store Title"
      },
      "category": {
        "id": "uuid",
        "title": "Category Title"
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

#### GET `/public/product-manage/one/:storeSlug/:productSlug`

Get product by slug.

**Public** (no authentication required)

**Response**: Product object (same structure as list)

---

### Events

#### GET `/public/events/`

List all public events with pagination.

**Public** (no authentication required)

**Query Parameters**:

| Parameter | Type    | Default | Description      |
| --------- | ------- | ------- | ---------------- |
| `page`    | integer | 1       | Page number      |
| `limit`   | integer | 20      | Items per page   |
| `status`  | string  | -       | Filter by status |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Event Title",
      "description": "Event description",
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-02T00:00:00.000Z",
      "status": "UPCOMING",
      "creator": {
        "id": "uuid",
        "username": "creator",
        "avatarUrl": "https://..."
      },
      "ticketPrice": "50.00",
      "maxAttendees": 100,
      "registeredAttendees": 50
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 20,
    "totalPages": 1
  }
}
```

#### GET `/public/events/:eventId`

Get event by ID.

**Public** (no authentication required)

**Response**: Event object (same structure as list)

---

### Live Streams

#### GET `/public/live-streams/all`

List live streams with pagination.

**Public** (no authentication required)

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Stream Title",
      "description": "Stream description",
      "streamer": {
        "id": "uuid",
        "username": "streamer",
        "avatarUrl": "https://..."
      },
      "viewers": 1000,
      "startTime": "2024-01-01T00:00:00.000Z",
      "thumbnailUrl": "https://...",
      "status": "LIVE"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 10,
    "totalPages": 1
  }
}
```

#### GET `/public/live-streams/settings`

Get global live stream settings.

**Public** (no authentication required)

**Response**:

```json
{
  "data": {
    "enabled": true,
    "minimumSubscriptionLevel": 1,
    "chatEnabled": true,
    "pointsPerMessage": 1,
    "pointsPerWatchMinute": 10
  }
}
```

#### GET `/public/live-streams/one/by-id/:liveStreamId`

Get live stream by ID.

**Public** (no authentication required)

**Response**: Live stream object

#### GET `/public/live-streams/one/by-id/:creatorId/messages/all`

Get live stream messages.

**Public** (no authentication required)

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "username": "username",
      "content": "Chat message",
      "type": "CHAT",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1000,
    "totalPages": 50
  }
}
```

#### GET `/public/live-streams/settings/one/by-id/:creatorId`

Get live stream settings for a creator.

**Public** (no authentication required)

**Response**: Live stream settings object

#### POST `/public/live-streams/stream-token/:slug`

Mint an edge-proxy stream token for a Kick channel.

**Rate Limit**: 30 requests per 1 minute

**Request Body**:

```json
{
  "playbackUrl": "https://cdn.kick.com/stream.m3u8"
}
```

**Response**:

```json
{
  "data": {
    "token": "stream-token",
    "playbackUrl": "https://stream-edge.example.com/stream.m3u8"
  }
}
```

#### GET `/public/live-streams/kick-playback/:slug`

Get Kick HLS playback URL.

**Public** (no authentication required)

**Response**:

```json
{
  "data": {
    "playbackUrl": "https://cdn.kick.com/stream.m3u8"
  }
}
```

---

### Wallets

#### GET `/user/wallet/all`

Get all user wallets with pagination.

**Scope**: User

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "storeId": "uuid",
      "balance": "1000.00",
      "currency": "USD",
      "type": "GENERAL",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 3,
    "totalPages": 1
  }
}
```

**Wallet Types**:

| Type         | Description              |
| ------------ | ------------------------ |
| `USD`        | US Dollar wallet         |
| `GENERAL`    | General purpose wallet   |
| `STREAMER`   | Streamer earnings wallet |
| `TIME_BASED` | Time-based wallet        |
| `WAGER`      | Wager wallet             |

#### GET `/user/wallet/one/:walletId`

Get wallet by ID.

**Scope**: User

**Response**: Wallet object (same structure as list)

---

### Notifications

#### GET `/user/notifications/all`

Get all user notifications with pagination.

**Scope**: User

**Query Parameters**:

| Parameter | Type    | Default | Description           |
| --------- | ------- | ------- | --------------------- |
| `page`    | integer | 1       | Page number           |
| `limit`   | integer | 20      | Items per page        |
| `read`    | boolean | -       | Filter by read status |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "title": "Notification Title",
      "message": "Notification message",
      "type": "info",
      "data": {},
      "isRead": false,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 10,
    "totalPages": 1
  }
}
```

#### GET `/user/notifications/one/:notificationId`

Get notification by ID.

**Scope**: User

**Response**: Notification object

#### DELETE `/user/notifications/all`

Delete notifications.

**Scope**: User

**Request Body**:

```json
{
  "notificationIds": ["uuid1", "uuid2"]
}
```

**Response**: Deleted count

#### GET `/user/notifications/unsubscribes`

Get email unsubscribe preferences.

**Scope**: User

**Response**:

```json
{
  "data": {
    "marketing": false,
    "promotions": true,
    "system": false
  }
}
```

#### PUT `/user/notifications/unsubscribes`

Update email unsubscribe preferences.

**Scope**: User

**Request Body**:

```json
{
  "marketing": false,
  "promotions": true,
  "system": false
}
```

---

### Support Tickets

#### GET `/user/support-tickets/all`

Get user's support tickets.

**Scope**: User

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Ticket Title",
      "description": "Ticket description",
      "status": "OPEN",
      "priority": "MEDIUM",
      "category": {
        "id": "uuid",
        "name": "Technical Support"
      },
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

#### POST `/user/support-tickets`

Create a new support ticket.

**Scope**: User

**Request Body**:

```json
{
  "title": "Ticket Title",
  "description": "Ticket description",
  "categoryId": "uuid",
  "priority": "MEDIUM"
}
```

**Response**: Created ticket object

---

### Achievements

#### GET `/user/achievements/all`

Get user's achievements.

**Scope**: User

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "achievementId": "uuid",
      "title": "Achievement Title",
      "description": "Achievement description",
      "iconUrl": "https://...",
      "count": 5,
      "completedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### Leaderboards

#### GET `/public/leaderboards/all`

List public leaderboards.

**Public** (no authentication required)

**Query Parameters**:

| Parameter | Type    | Default | Description                             |
| --------- | ------- | ------- | --------------------------------------- |
| `page`    | integer | 1       | Page number                             |
| `limit`   | integer | 20      | Items per page                          |
| `period`  | string  | -       | Period (DAILY, WEEKLY, MONTHLY, CUSTOM) |
| `status`  | string  | -       | Status (ACTIVE, PENDING, FINISHED)      |

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Leaderboard Title",
      "description": "Leaderboard description",
      "status": "ACTIVE",
      "period": "WEEKLY",
      "casinoProvider": "evolution",
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-07T00:00:00.000Z",
      "totalParticipants": 100,
      "totalPrizePool": "5000.00"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 10,
    "totalPages": 1
  }
}
```

#### GET `/user/leaderboards/all`

Get user's leaderboard participations.

**Scope**: User

**Response**:

```json
{
  "data": [
    {
      "id": "uuid",
      "leaderboardId": "uuid",
      "leaderboardTitle": "Leaderboard Title",
      "rank": 5,
      "score": "1000.00",
      "status": "ACTIVE"
    }
  ]
}
```

---

### Admin Endpoints

> Admin endpoints require `UserRole.ADMIN` and appropriate admin permissions.

#### GET `/admin/users/all`

List all users.

**Scope**: Admin

**Query Parameters**:

| Parameter | Type    | Default | Description    |
| --------- | ------- | ------- | -------------- |
| `page`    | integer | 1       | Page number    |
| `limit`   | integer | 20      | Items per page |
| `search`  | string  | -       | Search query   |
| `role`    | string  | -       | Filter by role |

**Response**: Paginated user list

#### PATCH `/admin/users/:userId`

Update user.

**Scope**: Admin

**Request Body**:

```json
{
  "roles": ["USER", "CREATOR"],
  "adminPermissions": ["USERS_MANAGEMENT"],
  "isApproved": true
}
```

**Response**: Updated user

---

### Creator Endpoints

> Creator endpoints require `UserRole.CREATOR`.

#### GET `/creator/dashboard`

Get creator dashboard data.

**Scope**: Creator

**Response**:

```json
{
  "data": {
    "statistics": {
      "totalFollowers": 1000,
      "totalRevenue": "5000.00",
      "activeUsers": 100,
      "liveViews": 500
    },
    "recentActivity": [
      {
        "type": "sale",
        "amount": "100.00",
        "timestamp": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

---

## 📊 Data Models

### User

| Field              | Type              | Description                             |
| ------------------ | ----------------- | --------------------------------------- |
| `id`               | string (UUID)     | User ID                                 |
| `username`         | string            | Username                                |
| `email`            | string (citext)   | Email address (case-insensitive)        |
| `emailVerified`    | boolean           | Email verification status               |
| `avatarUrl`        | string            | Avatar image URL                        |
| `roles`            | UserRole[]        | User roles (USER, ADMIN, CREATOR)       |
| `adminPermissions` | AdminPermission[] | Admin permissions (20+ permissions)     |
| `isApproved`       | boolean           | Approval status for creators/references |
| `isOnline`         | boolean           | Online status                           |
| `isLive`           | boolean           | Live stream status                      |
| `experiencePoints` | decimal           | Experience points                       |
| `experienceLevel`  | integer           | Experience level                        |
| `twoFactorEnabled` | boolean           | 2FA status                              |
| `createdAt`        | datetime          | Creation timestamp                      |
| `lastLoginAt`      | datetime          | Last login timestamp                    |

### Creator

| Field              | Type            | Description                |
| ------------------ | --------------- | -------------------------- |
| `id`               | string (UUID)   | Creator ID                 |
| `userId`           | string (UUID)   | Associated user ID         |
| `siteSlug`         | string (citext) | Creator site slug (unique) |
| `siteTitle`        | string          | Creator site title         |
| `siteDescription`  | string          | Creator site description   |
| `sitePrimaryColor` | string          | Primary color (hex)        |
| `socialLinks`      | JSON            | Social media URLs          |
| `banners`          | JSON            | Banner image URLs          |
| `blocks`           | JSON            | Site content blocks        |
| `isApproved`       | boolean         | Approval status            |
| `createdAt`        | datetime        | Creation timestamp         |

### Wallet

| Field       | Type          | Description                                             |
| ----------- | ------------- | ------------------------------------------------------- |
| `id`        | string (UUID) | Wallet ID                                               |
| `userId`    | string (UUID) | Owner user ID                                           |
| `storeId`   | string (UUID) | Associated store ID (nullable)                          |
| `balance`   | decimal       | Wallet balance                                          |
| `currency`  | string        | Currency code                                           |
| `type`      | WalletType    | Wallet type (USD, GENERAL, STREAMER, TIME_BASED, WAGER) |
| `createdAt` | datetime      | Creation timestamp                                      |
| `updatedAt` | datetime      | Last update timestamp                                   |

### Lootbox

| Field         | Type            | Description                    |
| ------------- | --------------- | ------------------------------ |
| `id`          | string (UUID)   | Lootbox ID                     |
| `title`       | string          | Lootbox title                  |
| `description` | string          | Lootbox description            |
| `slug`        | string (citext) | Lootbox slug (unique)          |
| `imageUrl`    | string          | Lootbox image URL              |
| `price`       | decimal         | Price                          |
| `currency`    | string          | Currency (USDT)                |
| `marks`       | LootboxMark[]   | Marks (FEATURED, POPULAR, NEW) |
| `createdAt`   | datetime        | Creation timestamp             |

### Raffle

| Field          | Type          | Description             |
| -------------- | ------------- | ----------------------- |
| `id`           | string (UUID) | Raffle ID               |
| `title`        | string        | Raffle title            |
| `description`  | string        | Raffle description      |
| `slug`         | string        | Raffle slug             |
| `startDate`    | datetime      | Start date              |
| `endDate`      | datetime      | End date                |
| `ticketPrice`  | decimal       | Ticket price            |
| `totalTickets` | integer       | Total tickets available |
| `soldTickets`  | integer       | Sold tickets count      |
| `prize`        | JSON          | Raffle prize details    |
| `status`       | string        | Raffle status           |

### Notification

| Field       | Type          | Description                                       |
| ----------- | ------------- | ------------------------------------------------- |
| `id`        | string (UUID) | Notification ID                                   |
| `userId`    | string (UUID) | Owner user ID                                     |
| `title`     | string        | Notification title                                |
| `message`   | string        | Notification message                              |
| `type`      | string        | Notification type (info, success, warning, error) |
| `data`      | JSON          | Additional data                                   |
| `isRead`    | boolean       | Read status                                       |
| `createdAt` | datetime      | Creation timestamp                                |

---

## ❌ Error Handling

### Error Response Format

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is invalid"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/user/users/my-profile"
}
```

### Domain-Specific Error Codes

The API uses domain-specific error codes for better error handling:

| Domain  | Error Code                               | Description               |
| ------- | ---------------------------------------- | ------------------------- |
| Auth    | `INVALID_CREDENTIALS`                    | Invalid username/password |
| Auth    | `ACCOUNT_NOT_VERIFIED`                   | Email not verified        |
| Auth    | `TWO_FACTOR_REQUIRED`                    | 2FA verification needed   |
| Wallet  | `INSUFFICIENT_BALANCE`                   | Wallet balance too low    |
| Wallet  | `WALLET_NOT_FOUND`                       | Wallet not found          |
| Lootbox | `LOOTBOX_NOT_FOUND`                      | Lootbox not found         |
| Lootbox | `INSUFFICIENT_FUNDS`                     | Cannot afford lootbox     |
| Raffle  | `RAFFLE_ENDED`                           | Raffle has ended          |
| Raffle  | `RAFFLE_SOLD_OUT`                        | No tickets remaining      |
| User    | `USERNAME_TAKEN`                         | Username already exists   |
| User    | `EMAIL_TAKEN`                            | Email already exists      |
| Stream  | `STREAM_PROXY_PLAYBACK_HOST_NOT_ALLOWED` | Invalid playback URL host |

### HTTP Status Codes

| Code  | Description                          |
| ----- | ------------------------------------ |
| `200` | Success                              |
| `201` | Created                              |
| `400` | Bad Request (validation error)       |
| `401` | Unauthorized                         |
| `403` | Forbidden (insufficient permissions) |
| `404` | Not Found                            |
| `409` | Conflict (duplicate resource)        |
| `422` | Unprocessable Entity                 |
| `429` | Too Many Requests                    |
| `500` | Internal Server Error                |

---

## ⚙️ Rate Limiting

The API implements rate limiting using `@nestjs/throttler` to prevent abuse.

### Rate Limit Headers

| Header                  | Description                 |
| ----------------------- | --------------------------- |
| `X-RateLimit-Limit`     | Maximum requests per window |
| `X-RateLimit-Remaining` | Remaining requests          |
| `X-RateLimit-Reset`     | Reset timestamp             |

### Default Rate Limits

| Endpoint Category                | Limit     | Time Window |
| -------------------------------- | --------- | ----------- |
| Authentication (register, login) | 10        | 1 minute    |
| Authentication (OAuth init)      | 10        | 1 minute    |
| Check exists                     | 30        | 1 minute    |
| Public endpoints                 | 20        | 1 minute    |
| User endpoints                   | 20        | 1 minute    |
| Health check                     | Unlimited | -           |

### Overriding Rate Limits

Endpoints can override the default rate limit:

```typescript
@Throttle({ default: { limit: 30, ttl: minutes(1) } })
```

### Rate Limit Response

```json
{
  "statusCode": 429,
  "message": "Too many requests",
  "error": "Too Many Requests",
  "retryAfter": 60
}
```

---

## 📡 Real-time WebSockets

The API provides real-time WebSocket endpoints for:

- **Notifications**: Real-time notification updates
- **Live Streams**: Live stream chat and updates
- **Leaderboards**: Real-time leaderboard updates

### WebSocket Connection

```
ws://localhost:4000/ws
```

### Authentication

Send authentication message after connecting:

```json
{
  "type": "authenticate",
  "token": "session_cookie_value"
}
```

### Subscribed Events

| Event                  | Description                 |
| ---------------------- | --------------------------- |
| `notification.created` | New notification received   |
| `notification.read`    | Notification marked as read |
| `liveStream.started`   | Stream started              |
| `liveStream.ended`     | Stream ended                |
| `liveStream.message`   | Chat message received       |
| `leaderboard.updated`  | Leaderboard updated         |

---

## 🧪 Testing

### API Testing with cURL

```bash
# Test health check
curl -H "x-rewardsvip-health-token: your-token" http://localhost:4000/common/health/check

# Test public endpoint
curl http://localhost:4000/api/v1/public/creators/

# Test authenticated endpoint
curl -X GET http://localhost:4000/api/v1/user/users/my-profile \
  -H "Cookie: connect.sid=s%3A..."
```

### API Testing with Swagger

Access the interactive API documentation at:

```
http://localhost:4000/swagger
```

---

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Swagger/OpenAPI Specification](https://swagger.io/specification/)
- [Express Session Documentation](https://www.npmjs.com/package/express-session)
- [NestJS Throttler Documentation](https://docs.nestjs.com/techniques/rate-limiting)
