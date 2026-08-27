# Rewards VIP Database Schema Documentation

This document provides comprehensive documentation for the Rewards VIP database schema.

## 📋 Table of Contents

- [Overview](#overview)
- [Database Configuration](#database-configuration)
- [Schema Files](#schema-files)
- [Entities](#entities)
  - [Users & Authentication](#users--authentication)
  - [Creator Settings](#creator-settings)
  - [Wallets & Transactions](#wallets--transactions)
  - [Rewards System](#rewards-system)
  - [Commerce](#commerce)
  - [Events & Live Streams](#events--live-streams)
  - [Support & Content](#support--content)
  - [Statistics & Leaderboards](#statistics--leaderboards)
  - [Casino Integration](#casino-integration)
  - [System Tables](#system-tables)

## 🔍 Overview

The Rewards VIP database is built on PostgreSQL and uses Prisma ORM for data management. The schema supports:

- **User Management**: Multi-provider OAuth authentication, profiles, and preferences
- **Creator Platform**: Creator dashboards, custom branding, and content management
- **Rewards System**: Achievements, lootboxes, and raffles
- **Commerce**: Store products, orders, and subscriptions
- **Live Streaming**: Stream management from Twitch/Kick with chat integration
- **Support System**: Ticket management and customer service
- **Analytics**: User and creator statistics tracking
- **Casino Integration**: Casino provider connections and wager tracking

### Database Features

- **UUIDs**: All primary keys use UUIDs for distributed ID generation
- **Timestamps**: All tables have `created_at` and `updated_at` timestamps
- **Soft Deletes**: Most tables support soft deletes with `is_deleted` flag
- **Indexes**: Comprehensive indexes including BTree and GIN (trigram) for search performance
- **CITEXT**: Case-insensitive text for usernames, emails, and slugs
- **Extensions**: `citext` and `pg_trgm` PostgreSQL extensions enabled

## 🛠️ Database Configuration

### Database Provider

- **Provider**: PostgreSQL
- **Extensions**: citext, pg_trgm
- **ORM**: Prisma (v7.8)
- **Adapter**: Pg (prisma-adapter-pg)

### Schema Files

```
prisma/schema/
├── schema.prisma                    # Main schema configuration
├── user.prisma                      # User entity and enums
├── user-session.prisma              # User sessions
├── user-oauth-token.prisma          # OAuth tokens
├── user-crypto-address.prisma       # Crypto wallet addresses
├── user-note.prisma                 # User notes (staff)
├── user-statistic.prisma            # User statistics
├── creator-settings.prisma          # Creator settings
├── creator-settings-metadata.prisma # Creator settings metadata
├── creator-staff.prisma             # Creator staff members
├── creator-statistic.prisma         # Creator statistics
├── wallet.prisma                    # Wallets
├── transaction.prisma               # Transactions
├── wallet-creator-settings.prisma   # Creator wallet settings
├── wallet-reset-log.prisma          # Wallet reset logs
├── achievements.prisma              # Achievements
├── achievements-user.prisma         # User achievements
├── experience-level.prisma          # Experience levels
├── lootbox.prisma                   # Lootboxes
├── lootbox-item.prisma              # Lootbox items
├── lootbox-open-history.prisma      # Lootbox open history
├── lootbox-favorite.prisma          # Favorite lootboxes
├── lootbox-identity.prisma          # Lootbox identities
├── raffle-tickets.prisma            # Raffle tickets
├── store.prisma                     # Stores
├── store-product.prisma             # Store products
├── store-product-favorite.prisma    # Favorite products
├── store-category.prisma            # Product categories
├── product-order.prisma             # Product orders
├── store-raffle.prisma              # Store raffles
├── store-challenge.prisma           # Store challenges
├── subscription.prisma              # Subscriptions
├── subscription-refferal.prisma     # Subscription referrals
├── subscription-statistic.prisma    # Subscription statistics
├── event.prisma                     # Events
├── live-stream.prisma               # Live streams
├── live-stream-message.prisma       # Live stream messages
├── live-stream-watch.prisma         # Live stream watches
├── live-stream-settings.prisma      # Live stream settings
├── live-stream-ban.prisma           # Live stream bans
├── live-stream-leaderboard.prisma   # Live stream leaderboards
├── live-stream-leaderboard-record.prisma # Live stream leaderboard records
├── live-stream-leaderboard-prize.prisma  # Live stream leaderboard prizes
├── live-stream-leaderboard-exclude.prisma # Live stream leaderboard exclusions
├── live-stream-level.prisma         # Live stream levels
├── live-stream-user-level.prisma    # Live stream user levels
├── support-ticket.prisma            # Support tickets
├── support-ticket-message.prisma    # Support ticket messages
├── support-ticket-category.prisma   # Support ticket categories
├── notification.prisma              # Notifications
├── notification-unsubscribe.prisma  # Notification unsubscribe preferences
├── leaderboard.prisma               # Leaderboards
├── leaderboard-record.prisma        # Leaderboard records
├── leaderboard-prize.prisma         # Leaderboard prizes
├── leaderboard-exclude.prisma       # Leaderboard exclusions
├── challenge-template.prisma        # Challenge templates
├── challenge-chain.prisma           # Challenge chains
├── challenge-chain-challenge.prisma # Challenge chain challenges
├── challenge-meta.prisma            # Challenge metadata
├── challenge-provider.prisma        # Challenge providers
├── challenge-settings.prisma        # Challenge settings
├── user-challenge-progress.prisma   # User challenge progress
├── faq.prisma                       # FAQs
├── inventory-item.prisma            # Inventory items
├── waitlist.prisma                  # Waitlist
├── offers-exclusive.prisma          # Exclusive offers
├── offers-platforms.prisma          # Offer platforms
├── casino-provider.prisma           # Casino providers
├── user-casino-connection.prisma    # Casino connections
├── user-casino-wager.prisma         # Casino wagers
├── casino-refferal.prisma           # Casino referrals
├── app-tokens.prisma                # Application tokens
├── coming-soon.prisma               # Coming soon features
└── user.prisma                      # User model definitions
```

## 📝 Entities

### Users & Authentication

#### Table: `users`

| Column                       | Type          | Description                                                          |
| ---------------------------- | ------------- | -------------------------------------------------------------------- |
| `id`                         | UUID          | Primary key                                                          |
| `created_at`                 | TIMESTAMP     | Creation timestamp                                                   |
| `updated_at`                 | TIMESTAMP     | Update timestamp                                                     |
| `last_login_at`              | TIMESTAMP     | Last login timestamp                                                 |
| `admin_granted_at`           | TIMESTAMP     | Admin permission granted timestamp                                   |
| `reference`                  | ENUM          | User reference source (EXTERNAL_MANUAL, CREATOR_DIRECT, SITE_DIRECT) |
| `session_version`            | INTEGER       | Session version counter                                              |
| `custom_domain`              | CITEXT        | Custom domain (unique)                                               |
| `custom_domain_cfid`         | TEXT          | Cloudflare domain ID                                                 |
| `is_kick_partner`            | BOOLEAN       | Kick partner status                                                  |
| `is_twitch_partner`          | BOOLEAN       | Twitch partner status                                                |
| `is_casino_partner`          | BOOLEAN       | Casino partner status                                                |
| `is_developer`               | BOOLEAN       | Developer status                                                     |
| `is_approved`                | BOOLEAN       | Approval status                                                      |
| `is_online`                  | BOOLEAN       | Online status                                                        |
| `is_live`                    | BOOLEAN       | Live stream status                                                   |
| `is_faux`                    | BOOLEAN       | Faux user status                                                     |
| `is_deleted`                 | BOOLEAN       | Soft delete flag                                                     |
| `username`                   | CITEXT        | Username (unique when not deleted)                                   |
| `avatar_url`                 | TEXT          | Avatar image URL                                                     |
| `password`                   | TEXT          | Password hash                                                        |
| `password_faux`              | TEXT          | Faux password hash                                                   |
| `wallet_usdt_erc_20`         | TEXT          | USDT ERC-20 wallet address                                           |
| `wallet_usdt_trc_20`         | TEXT          | USDT TRC-20 wallet address                                           |
| `two_factor_topt_secret`     | TEXT          | 2FA TOTP secret                                                      |
| `two_factor_topt_backups`    | TEXT[]        | 2FA backup codes                                                     |
| `two_factor_topt_enabled`    | BOOLEAN       | TOTP enabled                                                         |
| `two_factor_email_enabled`   | BOOLEAN       | Email 2FA enabled                                                    |
| `email`                      | CITEXT (NULL) | Email (unique when not deleted)                                      |
| `email_verified`             | BOOLEAN       | Email verification status                                            |
| `policy_agreed`              | BOOLEAN       | Policy agreement status                                              |
| `onboarding_completed`       | BOOLEAN       | Onboarding completion status                                         |
| `multi_accounts_detected`    | BOOLEAN       | Multi-account detection                                              |
| `experience_points`          | DECIMAL       | Experience points                                                    |
| `experience_level`           | INTEGER       | Experience level                                                     |
| `subscribers_external_count` | INTEGER       | External subscribers count                                           |
| `roles`                      | ENUM[]        | User roles (USER, ADMIN, CREATOR)                                    |
| `admin_permissions`          | ENUM[]        | Admin permissions array                                              |

**Enums**:

- `UserRole`: USER, ADMIN, CREATOR
- `UserApprove`: APPROVED, REJECTED
- `UserReference`: EXTERNAL_MANUAL, CREATOR_DIRECT, SITE_DIRECT
- `AdminPermission`: LIVE_STREAMS_MANAGEMENT, LEADERBOARDS_MANAGEMENT, CONNECTIONS_MANAGEMENT, INVENTORIES_MANAGEMENT, DASHBOARDS_MANAGEMENT, CHALLENGES_MANAGMENT, LOOTBOXES_MANAGEMENT, CREATORS_MANAGEMENT, RAFFLES_MANAGEMENT, TICKETS_MANAGEMENT, WALLETS_MANAGEMENT, CASINOS_MANAGEMENT, WAGERS_MANAGEMENT, STORES_MANAGEMENT, ORDERS_MANAGEMENT, EVENTS_MANAGEMENT, OFFERS_MANAGEMENT, ADMINS_MANAGEMENT, USERS_MANAGEMENT, FAQS_MANAGEMENT

**Indexes**:

- BTree: `created_at`, `updated_at`, `is_online`, `is_approved`, `is_live`, `is_faux`, `is_deleted`, `subscribers_external_count`
- GIN (trigram): `username`, `email`
- GIN (array): `roles`, `admin_permissions`

**Unique Constraints**:

- `username` (where `is_deleted = 'false'`)
- `email` (where `is_deleted = 'false'`)

#### Table: `user_session`

| Column          | Type      | Description        |
| --------------- | --------- | ------------------ |
| `id`            | UUID      | Primary key        |
| `user_id`       | UUID      | User ID (FK)       |
| `session_data`  | JSON      | Session data       |
| `provider`      | ENUM      | OAuth provider     |
| `access_token`  | TEXT      | Access token       |
| `refresh_token` | TEXT      | Refresh token      |
| `expires_at`    | TIMESTAMP | Token expiration   |
| `created_at`    | TIMESTAMP | Creation timestamp |
| `updated_at`    | TIMESTAMP | Update timestamp   |

#### Table: `user_oauth_token`

| Column          | Type      | Description        |
| --------------- | --------- | ------------------ |
| `id`            | UUID      | Primary key        |
| `user_id`       | UUID      | User ID (FK)       |
| `provider`      | ENUM      | OAuth provider     |
| `access_token`  | TEXT      | Access token       |
| `refresh_token` | TEXT      | Refresh token      |
| `expires_at`    | TIMESTAMP | Token expiration   |
| `created_at`    | TIMESTAMP | Creation timestamp |
| `updated_at`    | TIMESTAMP | Update timestamp   |

#### Table: `user_crypto_address`

| Column       | Type      | Description          |
| ------------ | --------- | -------------------- |
| `id`         | UUID      | Primary key          |
| `user_id`    | UUID      | User ID (FK)         |
| `network`    | ENUM      | Blockchain network   |
| `address`    | TEXT      | Wallet address       |
| `is_default` | BOOLEAN   | Default address flag |
| `created_at` | TIMESTAMP | Creation timestamp   |
| `updated_at` | TIMESTAMP | Update timestamp     |

### Creator Settings

#### Table: `creators_settings`

| Column                      | Type    | Description                           |
| --------------------------- | ------- | ------------------------------------- |
| `id`                        | UUID    | Primary key                           |
| `user_id`                   | UUID    | User ID (FK, unique)                  |
| `metadata_id`               | UUID    | Metadata ID (FK, unique)              |
| `maintance_mode`            | BOOLEAN | Maintenance mode flag                 |
| `site_icon_url`             | TEXT    | Site icon URL                         |
| `site_wallpaper_url`        | TEXT    | Site wallpaper URL                    |
| `site_banner_url`           | TEXT    | Site banner URL                       |
| `cases_banner_url`          | TEXT    | Cases banner URL                      |
| `offers_banner_url`         | TEXT    | Offers banner URL                     |
| `stores_banner_url`         | TEXT    | Stores banner URL                     |
| `wagers_banner_url`         | TEXT    | Wagers banner URL                     |
| `events_banner_url`         | TEXT    | Events banner URL                     |
| `quests_banner_url`         | TEXT    | Quests banner URL                     |
| `raffles_banner_url`        | TEXT    | Raffles banner URL                    |
| `default_banner_url`        | TEXT    | Default banner URL                    |
| `homepage_banner_url`       | TEXT    | Homepage banner URL                   |
| `leaderboards_banner_url`   | TEXT    | Leaderboards banner URL               |
| `kick_url`                  | TEXT    | Kick URL                              |
| `twitch_url`                | TEXT    | Twitch URL                            |
| `discord_url`               | TEXT    | Discord URL                           |
| `twitter_url`               | TEXT    | Twitter URL                           |
| `youtube_url`               | TEXT    | YouTube URL                           |
| `instagram_url`             | TEXT    | Instagram URL                         |
| `site_slug`                 | CITEXT  | Site slug (unique)                    |
| `site_title`                | TEXT    | Site title                            |
| `site_description`          | TEXT    | Site description                      |
| `site_call_to_action_text`  | TEXT    | Call to action text                   |
| `site_primary_color`        | TEXT    | Primary color (hex, default: #00AEFF) |
| `site_block_one_title`      | TEXT    | Block 1 title                         |
| `site_block_one_subtitle`   | TEXT    | Block 1 subtitle                      |
| `site_block_one_icon_url`   | TEXT    | Block 1 icon URL                      |
| `site_block_two_title`      | TEXT    | Block 2 title                         |
| `site_block_two_subtitle`   | TEXT    | Block 2 subtitle                      |
| `site_block_two_icon_url`   | TEXT    | Block 2 icon URL                      |
| `site_block_three_title`    | TEXT    | Block 3 title                         |
| `site_block_three_subtitle` | TEXT    | Block 3 subtitle                      |
| `site_block_three_icon_url` | TEXT    | Block 3 icon URL                      |

**Indexes**:

- GIN (trigram): `site_title`, `site_description`
- BTree: `created_at`, `updated_at`, `maintance_mode`

### Wallets & Transactions

#### Table: `wallets`

| Column       | Type      | Description                                             |
| ------------ | --------- | ------------------------------------------------------- |
| `id`         | UUID      | Primary key                                             |
| `user_id`    | UUID      | User ID (FK)                                            |
| `store_id`   | UUID      | Store ID (FK)                                           |
| `balance`    | DECIMAL   | Wallet balance (default: 0)                             |
| `type`       | ENUM      | Wallet type (USD, GENERAL, STREAMER, TIME_BASED, WAGER) |
| `created_at` | TIMESTAMP | Creation timestamp                                      |
| `updated_at` | TIMESTAMP | Update timestamp                                        |

**Unique Constraints**: `user_id`, `store_id`, `type`

**Indexes**: `type`, `created_at`, `updated_at`, `user_id`, `store_id`

#### Table: `transactions`

| Column                       | Type        | Description                             |
| ---------------------------- | ----------- | --------------------------------------- |
| `id`                         | UUID        | Primary key                             |
| `created_at`                 | TIMESTAMP   | Creation timestamp                      |
| `updated_at`                 | TIMESTAMP   | Update timestamp                        |
| `before_balance`             | DECIMAL     | Balance before transaction              |
| `after_balance`              | DECIMAL     | Balance after transaction               |
| `amount`                     | DECIMAL     | Transaction amount                      |
| `type`                       | ENUM        | Transaction type (CREDIT, DEBIT, RESET) |
| `tag`                        | ENUM        | Transaction tag                         |
| `reason`                     | TEXT        | Transaction reason                      |
| `wallet_id`                  | UUID        | Wallet ID (FK)                          |
| `casino_wager_id`            | UUID (NULL) | Casino wager ID (FK, unique)            |
| `inventory_item_id`          | UUID (NULL) | Inventory item ID (FK)                  |
| `order_id`                   | UUID (NULL) | Order ID (FK)                           |
| `raffle_id`                  | UUID (NULL) | Raffle ID (FK)                          |
| `leaderboard_record_id`      | UUID (NULL) | Leaderboard record ID (FK, unique)      |
| `user_challenge_progress_id` | UUID (NULL) | User challenge progress ID (FK)         |
| `original_transaction_id`    | UUID (NULL) | Original transaction ID (FK, unique)    |
| `rollback_transaction_id`    | UUID (NULL) | Rollback transaction ID (FK)            |

**Enums**:

- `TransactionType`: CREDIT, DEBIT, RESET
- `TransactionTag`: SCHEDULER_RESET, LEADERBOARD, TIME_BASED, INVENTORY, CHALLENGE, LOOTBOX, RAFFLE, STORE, ADMIN, WAGER

### Rewards System

#### Table: `achievements`

| Column        | Type        | Description              |
| ------------- | ----------- | ------------------------ |
| `id`          | UUID        | Primary key              |
| `name`        | TEXT        | Achievement name         |
| `description` | TEXT        | Achievement description  |
| `ico`         | TEXT        | Achievement icon URL     |
| `default`     | ENUM (NULL) | Default achievement type |
| `creator_id`  | UUID (NULL) | Creator ID (FK)          |
| `is_deleted`  | BOOLEAN     | Soft delete flag         |
| `created_at`  | TIMESTAMP   | Creation timestamp       |
| `updated_at`  | TIMESTAMP   | Update timestamp         |

**Enums**:

- `AchievementDefault`: WAGER_START, WAGER_MID, WAGER_MAX, WATCH_BRONZE, WATCH_SILVER, WATCH_EMERALD, WATCH_CRYSTAL, SOCIAL_INSIDER, SOCIAL_CLOVER, COMMUNITY_HERO, EVENT_MVP

**Indexes**: `name` (BTree + GIN trigram), `description` (GIN trigram), `creator_id`, `created_at`, `updated_at`

#### Table: `user_achievements`

| Column           | Type      | Description          |
| ---------------- | --------- | -------------------- |
| `id`             | UUID      | Primary key          |
| `achievement_id` | UUID      | Achievement ID (FK)  |
| `user_id`        | UUID      | User ID (FK)         |
| `count`          | INTEGER   | Completion count     |
| `completed_at`   | TIMESTAMP | Completion timestamp |
| `created_at`     | TIMESTAMP | Creation timestamp   |
| `updated_at`     | TIMESTAMP | Update timestamp     |

#### Table: `experience_levels`

| Column            | Type      | Description        |
| ----------------- | --------- | ------------------ |
| `id`              | UUID      | Primary key        |
| `level`           | INTEGER   | Experience level   |
| `required_points` | DECIMAL   | Required points    |
| `created_at`      | TIMESTAMP | Creation timestamp |
| `updated_at`      | TIMESTAMP | Update timestamp   |

#### Table: `lootboxes`

| Column       | Type        | Description                           |
| ------------ | ----------- | ------------------------------------- |
| `id`         | UUID        | Primary key                           |
| `is_deleted` | BOOLEAN     | Soft delete flag                      |
| `created_at` | TIMESTAMP   | Creation timestamp                    |
| `updated_at` | TIMESTAMP   | Update timestamp                      |
| `name`       | TEXT        | Lootbox name                          |
| `slug`       | TEXT        | Lootbox slug                          |
| `mark`       | ENUM        | Lootbox mark (FEATURED, POPULAR, NEW) |
| `image_url`  | TEXT (NULL) | Image URL (unique)                    |
| `user_id`    | UUID        | User/Creator ID (FK)                  |

**Enums**:

- `LootboxMark`: FEATURED, POPULAR, NEW

**Indexes**: `created_at`, `updated_at`, `is_deleted`, `user_id`, `mark`, `slug` (BTree + GIN trigram), `name` (BTree + GIN trigram), `user_id + created_at`

#### Table: `lootbox_items`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `lootbox_id` | UUID      | Lootbox ID (FK)    |
| `name`       | TEXT      | Item name          |
| `rarity`     | ENUM      | Item rarity        |
| `value`      | DECIMAL   | Item value         |
| `image_url`  | TEXT      | Item image URL     |
| `is_deleted` | BOOLEAN   | Soft delete flag   |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Enums**:

- `LootboxItemRarity`: COMMON, UNCOMMON, RARE, EPIC, LEGENDARY, MYTHIC

#### Table: `lootbox_open_histories`

| Column        | Type      | Description        |
| ------------- | --------- | ------------------ |
| `id`          | UUID      | Primary key        |
| `lootbox_id`  | UUID      | Lootbox ID (FK)    |
| `user_id`     | UUID      | User ID (FK)       |
| `item_id`     | UUID      | Item ID (FK)       |
| `item_value`  | DECIMAL   | Item value         |
| `item_rarity` | ENUM      | Item rarity        |
| `created_at`  | TIMESTAMP | Creation timestamp |
| `updated_at`  | TIMESTAMP | Update timestamp   |

#### Table: `lootbox_favorites`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `lootbox_id` | UUID      | Lootbox ID (FK)    |
| `user_id`    | UUID      | User ID (FK)       |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Unique Constraints**: `lootbox_id`, `user_id`

#### Table: `lootbox_identities`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `lootbox_id` | UUID      | Lootbox ID (FK)    |
| `user_id`    | UUID      | User ID (FK)       |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

#### Table: `raffle_tickets`

| Column         | Type      | Description        |
| -------------- | --------- | ------------------ |
| `id`           | UUID      | Primary key        |
| `raffle_id`    | UUID      | Raffle ID (FK)     |
| `user_id`      | UUID      | User ID (FK)       |
| `ticket_count` | INTEGER   | Ticket count       |
| `entry_id`     | TEXT      | External entry ID  |
| `is_winner`    | BOOLEAN   | Winner flag        |
| `created_at`   | TIMESTAMP | Creation timestamp |
| `updated_at`   | TIMESTAMP | Update timestamp   |

### Commerce

#### Table: `stores`

| Column        | Type        | Description                |
| ------------- | ----------- | -------------------------- |
| `id`          | UUID        | Primary key                |
| `created_at`  | TIMESTAMP   | Creation timestamp         |
| `updated_at`  | TIMESTAMP   | Update timestamp           |
| `slug`        | TEXT        | Store slug (unique)        |
| `description` | TEXT (NULL) | Store description          |
| `type`        | ENUM        | Store type                 |
| `status`      | ENUM        | Store status               |
| `owner_id`    | UUID (NULL) | Owner user ID (FK, unique) |

**Enums**:

- `StoreStatus`: DRAFT, PENDING, ACTIVE, SUSPENDED, DISABLED, ARCHIVED
- `WalletType`: USD, GENERAL, STREAMER, TIME_BASED, WAGER

**Indexes**: `slug` (BTree + GIN trigram), `description` (GIN trigram), `owner_id + type`, `status`, `type`, `created_at`, `updated_at`, `owner_id`

#### Table: `store_products`

| Column        | Type        | Description         |
| ------------- | ----------- | ------------------- |
| `id`          | UUID        | Primary key         |
| `store_id`    | UUID        | Store ID (FK)       |
| `name`        | TEXT        | Product name        |
| `description` | TEXT (NULL) | Product description |
| `price`       | DECIMAL     | Product price       |
| `image_url`   | TEXT (NULL) | Product image URL   |
| `external_id` | TEXT (NULL) | External product ID |
| `is_deleted`  | BOOLEAN     | Soft delete flag    |
| `created_at`  | TIMESTAMP   | Creation timestamp  |
| `updated_at`  | TIMESTAMP   | Update timestamp    |

**Indexes**: `store_id`, `external_id`, `name` (GIN trigram), `created_at`, `updated_at`

#### Table: `store_product_favorites`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `product_id` | UUID      | Product ID (FK)    |
| `user_id`    | UUID      | User ID (FK)       |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Unique Constraints**: `product_id`, `user_id`

#### Table: `store_category`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `store_id`   | UUID      | Store ID (FK)      |
| `name`       | TEXT      | Category name      |
| `slug`       | TEXT      | Category slug      |
| `is_deleted` | BOOLEAN   | Soft delete flag   |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

#### Table: `product_orders`

| Column        | Type        | Description        |
| ------------- | ----------- | ------------------ |
| `id`          | UUID        | Primary key        |
| `product_id`  | UUID        | Product ID (FK)    |
| `user_id`     | UUID        | User ID (FK)       |
| `quantity`    | INTEGER     | Order quantity     |
| `total_price` | DECIMAL     | Total price        |
| `status`      | ENUM        | Order status       |
| `external_id` | TEXT (NULL) | External order ID  |
| `created_at`  | TIMESTAMP   | Creation timestamp |
| `updated_at`  | TIMESTAMP   | Update timestamp   |

**Enums**:

- `ProductOrderStatus`: PENDING, CONFIRMED, COMPLETED, CANCELLED, REFUNDED

#### Table: `store_raffles`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `store_id`   | UUID      | Store ID (FK)      |
| `raffle_id`  | UUID      | Raffle ID (FK)     |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

#### Table: `store_challenges`

| Column         | Type      | Description        |
| -------------- | --------- | ------------------ |
| `id`           | UUID      | Primary key        |
| `store_id`     | UUID      | Store ID (FK)      |
| `challenge_id` | UUID      | Challenge ID (FK)  |
| `created_at`   | TIMESTAMP | Creation timestamp |
| `updated_at`   | TIMESTAMP | Update timestamp   |

#### Table: `subscriptions`

| Column             | Type      | Description                |
| ------------------ | --------- | -------------------------- |
| `id`               | UUID      | Primary key                |
| `order`            | INTEGER   | Subscription order         |
| `subscriber_id`    | UUID      | Subscriber user ID (FK)    |
| `subscribed_to_id` | UUID      | Subscribed-to user ID (FK) |
| `created_at`       | TIMESTAMP | Creation timestamp         |
| `updated_at`       | TIMESTAMP | Update timestamp           |

**Unique Constraints**: `subscriber_id`, `subscribed_to_id`

### Events & Live Streams

#### Table: `events`

| Column        | Type        | Description                             |
| ------------- | ----------- | --------------------------------------- |
| `id`          | UUID        | Primary key                             |
| `type`        | ENUM        | Event type (TOURNAMENT, STREAM, RAFFLE) |
| `title`       | TEXT        | Event title                             |
| `description` | TEXT        | Event description                       |
| `image_url`   | TEXT (NULL) | Event image URL                         |
| `platform`    | ENUM (NULL) | Platform                                |
| `is_deleted`  | BOOLEAN     | Soft delete flag                        |
| `created_at`  | TIMESTAMP   | Creation timestamp                      |
| `updated_at`  | TIMESTAMP   | Update timestamp                        |
| `starting_at` | TIMESTAMP   | Event start time                        |
| `ending_at`   | TIMESTAMP   | Event end time                          |
| `user_id`     | UUID        | Creator user ID (FK)                    |

**Enums**:

- `EventType`: TOURNAMENT, STREAM, RAFFLE

**Indexes**: `title` (GIN trigram), `description` (GIN trigram), `type`, `platform`, `created_at`, `updated_at`, `starting_at`, `ending_at`, `user_id`, `is_deleted`

#### Table: `live_streams`

| Column          | Type      | Description                    |
| --------------- | --------- | ------------------------------ |
| `id`            | UUID      | Primary key                    |
| `provider`      | ENUM      | Stream provider (KICK, TWITCH) |
| `created_at`    | TIMESTAMP | Creation timestamp             |
| `updated_at`    | TIMESTAMP | Update timestamp               |
| `creator_id`    | UUID      | Creator user ID (FK)           |
| `slug`          | CITEXT    | Stream slug                    |
| `title`         | TEXT      | Stream title                   |
| `language`      | TEXT      | Stream language                |
| `thumbnail_url` | TEXT      | Thumbnail URL                  |
| `viewers_count` | INTEGER   | Current viewer count           |
| `tags`          | TEXT[]    | Stream tags                    |
| `is_live`       | BOOLEAN   | Is currently live              |
| `is_mature`     | BOOLEAN   | Mature content flag            |
| `is_casino`     | BOOLEAN   | Casino stream flag             |

**Enums**:

- `LiveStreamProvider`: KICK, TWITCH

**Unique Constraints**: `provider`, `creator_id`, `created_at`

**Indexes**: `created_at`, `updated_at`, `creator_id`, `provider`, `title` (BTree + GIN trigram), `is_live`, `is_mature`, `is_casino`, `viewers_count`

#### Table: `live_stream_messages`

| Column         | Type        | Description                    |
| -------------- | ----------- | ------------------------------ |
| `id`           | UUID        | Primary key                    |
| `stream_id`    | UUID        | Stream ID (FK)                 |
| `user_id`      | UUID        | User ID (FK)                   |
| `creator_id`   | UUID (NULL) | Creator ID (FK, for self-chat) |
| `message`      | TEXT        | Message content                |
| `message_type` | ENUM        | Message type                   |
| `is_deleted`   | BOOLEAN     | Soft delete flag               |
| `created_at`   | TIMESTAMP   | Creation timestamp             |
| `updated_at`   | TIMESTAMP   | Update timestamp               |

**Enums**:

- `LiveStreamMessageType`: CHAT, SYSTEM, SUB_ONLY, MOD_ONLY

#### Table: `live_stream_watches`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `stream_id`  | UUID      | Stream ID (FK)     |
| `user_id`    | UUID      | User ID (FK)       |
| `watched_at` | TIMESTAMP | Watch timestamp    |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Unique Constraints**: `stream_id`, `user_id`, `watched_at`

#### Table: `live_stream_settings`

| Column                   | Type      | Description           |
| ------------------------ | --------- | --------------------- |
| `creator_id`             | UUID      | Creator ID (FK, PK)   |
| `chat_enabled`           | BOOLEAN   | Chat enabled          |
| `subscribers_only`       | BOOLEAN   | Subscribers only chat |
| `followers_only`         | BOOLEAN   | Followers only chat   |
| `followers_only_minutes` | INTEGER   | Minutes to follow     |
| `slow_mode_seconds`      | INTEGER   | Slow mode seconds     |
| `created_at`             | TIMESTAMP | Creation timestamp    |
| `updated_at`             | TIMESTAMP | Update timestamp      |

#### Table: `live_stream_bans`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `stream_id`  | UUID      | Stream ID (FK)     |
| `user_id`    | UUID      | User ID (FK)       |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Unique Constraints**: `stream_id`, `user_id`

#### Table: `live_stream_leaderboards`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `stream_id`  | UUID      | Stream ID (FK)     |
| `name`       | TEXT      | Leaderboard name   |
| `type`       | TEXT      | Leaderboard type   |
| `is_deleted` | BOOLEAN   | Soft delete flag   |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

#### Table: `live_stream_leaderboard_records`

| Column           | Type      | Description         |
| ---------------- | --------- | ------------------- |
| `id`             | UUID      | Primary key         |
| `leaderboard_id` | UUID      | Leaderboard ID (FK) |
| `user_id`        | UUID      | User ID (FK)        |
| `score`          | INTEGER   | User score          |
| `rank`           | INTEGER   | User rank           |
| `created_at`     | TIMESTAMP | Creation timestamp  |
| `updated_at`     | TIMESTAMP | Update timestamp    |

#### Table: `live_stream_leaderboard_prizes`

| Column           | Type      | Description           |
| ---------------- | --------- | --------------------- |
| `id`             | UUID      | Primary key           |
| `leaderboard_id` | UUID      | Leaderboard ID (FK)   |
| `rank_from`      | INTEGER   | Rank from (inclusive) |
| `rank_to`        | INTEGER   | Rank to (inclusive)   |
| `reward`         | TEXT      | Reward description    |
| `created_at`     | TIMESTAMP | Creation timestamp    |
| `updated_at`     | TIMESTAMP | Update timestamp      |

#### Table: `live_stream_leaderboard_excludes`

| Column           | Type      | Description         |
| ---------------- | --------- | ------------------- |
| `id`             | UUID      | Primary key         |
| `leaderboard_id` | UUID      | Leaderboard ID (FK) |
| `user_id`        | UUID      | User ID (FK)        |
| `created_at`     | TIMESTAMP | Creation timestamp  |
| `updated_at`     | TIMESTAMP | Update timestamp    |

#### Table: `live_stream_levels`

| Column            | Type      | Description        |
| ----------------- | --------- | ------------------ |
| `id`              | UUID      | Primary key        |
| `creator_id`      | UUID      | Creator ID (FK)    |
| `level`           | INTEGER   | Level              |
| `required_points` | INTEGER   | Required points    |
| `created_at`      | TIMESTAMP | Creation timestamp |
| `updated_at`      | TIMESTAMP | Update timestamp   |

#### Table: `live_stream_user_levels`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `creator_id` | UUID      | Creator ID (FK)    |
| `user_id`    | UUID      | User ID (FK)       |
| `level`      | INTEGER   | Current level      |
| `points`     | INTEGER   | Current points     |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Unique Constraints**: `creator_id`, `user_id`

### Support & Content

#### Table: `support_ticket_categories`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `name`       | TEXT      | Category name      |
| `slug`       | CITEXT    | Category slug      |
| `creator_id` | UUID      | Creator ID (FK)    |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

#### Table: `support_tickets`

| Column                              | Type        | Description                            |
| ----------------------------------- | ----------- | -------------------------------------- |
| `id`                                | UUID        | Primary key                            |
| `created_at`                        | TIMESTAMP   | Creation timestamp                     |
| `updated_at`                        | TIMESTAMP   | Update timestamp                       |
| `title`                             | TEXT        | Ticket title                           |
| `type`                              | ENUM        | Ticket type (GLOBAL, CREATOR)          |
| `status`                            | ENUM        | Ticket status                          |
| `priority`                          | ENUM        | Ticket priority                        |
| `notes`                             | TEXT[]      | Staff notes                            |
| `creator_id`                        | UUID (NULL) | Creator ID (FK)                        |
| `assigned_staff_id`                 | UUID (NULL) | Assigned staff ID (FK)                 |
| `assigned_admin_id`                 | UUID (NULL) | Assigned admin ID (FK)                 |
| `user_id`                           | UUID        | User ID (FK)                           |
| `category_id`                       | UUID (NULL) | Category ID (FK)                       |
| `product_order_id`                  | UUID (NULL) | Related product order (FK)             |
| `challenge_progress_id`             | UUID (NULL) | Related challenge progress (FK)        |
| `leaderboard_record_id`             | UUID (NULL) | Related leaderboard record (FK)        |
| `live_stream_leaderboard_record_id` | UUID (NULL) | Related stream leaderboard record (FK) |

**Enums**:

- `SupportTicketStatus`: OPENED, REOPENED, IN_PROGRESS, RESOLVED
- `SupportTicketPriority`: LOW, MEDIUM, HIGH
- `SupportTicketType`: GLOBAL, CREATOR

**Indexes**: `created_at`, `updated_at`, `user_id`, `creator_id`, `assigned_staff_id`, `title` (BTree + GIN trigram), `type`, `status`, `priority`

#### Table: `support_ticket_messages`

| Column          | Type      | Description        |
| --------------- | --------- | ------------------ |
| `id`            | UUID      | Primary key        |
| `ticket_id`     | UUID      | Ticket ID (FK)     |
| `user_id`       | UUID      | User ID (FK)       |
| `message`       | TEXT      | Message content    |
| `is_from_staff` | BOOLEAN   | From staff flag    |
| `created_at`    | TIMESTAMP | Creation timestamp |
| `updated_at`    | TIMESTAMP | Update timestamp   |

#### Table: `faqs`

| Column        | Type      | Description        |
| ------------- | --------- | ------------------ |
| `id`          | UUID      | Primary key        |
| `title`       | TEXT      | FAQ title          |
| `description` | TEXT      | FAQ description    |
| `creator_id`  | UUID      | Creator ID (FK)    |
| `created_at`  | TIMESTAMP | Creation timestamp |
| `updated_at`  | TIMESTAMP | Update timestamp   |

#### Table: `notification`

| Column       | Type      | Description          |
| ------------ | --------- | -------------------- |
| `id`         | UUID      | Primary key          |
| `user_id`    | UUID      | User ID (FK)         |
| `title`      | TEXT      | Notification title   |
| `message`    | TEXT      | Notification message |
| `type`       | TEXT      | Notification type    |
| `is_read`    | BOOLEAN   | Read status          |
| `created_at` | TIMESTAMP | Creation timestamp   |
| `updated_at` | TIMESTAMP | Update timestamp     |

#### Table: `notification_unsubscribe`

| Column            | Type      | Description             |
| ----------------- | --------- | ----------------------- |
| `id`              | UUID      | Primary key             |
| `user_id`         | UUID      | User ID (FK)            |
| `token`           | TEXT      | Unsubscribe token       |
| `is_active`       | BOOLEAN   | Unsubscribe active flag |
| `unsubscribed_at` | TIMESTAMP | Unsubscribe timestamp   |
| `created_at`      | TIMESTAMP | Creation timestamp      |
| `updated_at`      | TIMESTAMP | Update timestamp        |

### Statistics & Leaderboards

#### Table: `user_statistics`

| Column             | Type      | Description            |
| ------------------ | --------- | ---------------------- |
| `id`               | UUID      | Primary key            |
| `user_id`          | UUID      | User ID (FK, unique)   |
| `total_wins`       | INTEGER   | Total wins             |
| `total_losses`     | INTEGER   | Total losses           |
| `total_earned`     | DECIMAL   | Total earned amount    |
| `lootboxes_opened` | INTEGER   | Lootboxes opened count |
| `raffle_tickets`   | INTEGER   | Raffle tickets count   |
| `created_at`       | TIMESTAMP | Creation timestamp     |
| `updated_at`       | TIMESTAMP | Update timestamp       |

#### Table: `creator_statistics`

| Column            | Type      | Description             |
| ----------------- | --------- | ----------------------- |
| `id`              | UUID      | Primary key             |
| `creator_id`      | UUID      | Creator ID (FK, unique) |
| `total_followers` | INTEGER   | Total followers         |
| `total_revenue`   | DECIMAL   | Total revenue           |
| `active_users`    | INTEGER   | Active users count      |
| `live_views`      | INTEGER   | Live views count        |
| `created_at`      | TIMESTAMP | Creation timestamp      |
| `updated_at`      | TIMESTAMP | Update timestamp        |

#### Table: `subscription_statistics`

| Column              | Type      | Description                  |
| ------------------- | --------- | ---------------------------- |
| `id`                | UUID      | Primary key                  |
| `subscription_id`   | UUID      | Subscription ID (FK, unique) |
| `total_subscribers` | INTEGER   | Total subscribers            |
| `total_revenue`     | DECIMAL   | Total revenue                |
| `created_at`        | TIMESTAMP | Creation timestamp           |
| `updated_at`        | TIMESTAMP | Update timestamp             |

#### Table: `leaderboards`

| Column                     | Type      | Description              |
| -------------------------- | --------- | ------------------------ |
| `id`                       | UUID      | Primary key              |
| `created_at`               | TIMESTAMP | Creation timestamp       |
| `updated_at`               | TIMESTAMP | Update timestamp         |
| `started_at`               | TIMESTAMP | Leaderboard start time   |
| `ended_at`                 | TIMESTAMP | Leaderboard end time     |
| `period`                   | ENUM      | Leaderboard period       |
| `status`                   | ENUM      | Leaderboard status       |
| `name`                     | TEXT      | Leaderboard name         |
| `rules`                    | TEXT[]    | Rules                    |
| `provider_id`              | UUID      | Casino provider ID (FK)  |
| `is_primary`               | BOOLEAN   | Primary leaderboard flag |
| `auto_recreate`            | BOOLEAN   | Auto recreate flag       |
| `mask_usernames`           | BOOLEAN   | Mask usernames flag      |
| `positions_total_count`    | INTEGER   | Total positions count    |
| `positions_total_wagers`   | DECIMAL   | Total wagers             |
| `positions_top_cash`       | DECIMAL   | Top cash position        |
| `positions_summary_cash`   | DECIMAL   | Summary cash             |
| `positions_top_points`     | DECIMAL   | Top points position      |
| `positions_summary_points` | DECIMAL   | Summary points           |
| `creator_id`               | UUID      | Creator ID (FK)          |

**Enums**:

- `LeaderboardStatus`: ACTIVE, PENDING, FINISHED
- `LeaderboardPeriod`: DAILY, WEEKLY, MONTHLY, CUSTOM

**Indexes**: `created_at`, `updated_at`, `started_at`, `ended_at`, `creator_id`, `provider_id`, `name` (BTree + GIN trigram), `positions_total_count`, `positions_summary_points`, `positions_summary_cash`, `is_primary`

#### Table: `leaderboard_records`

| Column           | Type      | Description         |
| ---------------- | --------- | ------------------- |
| `id`             | UUID      | Primary key         |
| `leaderboard_id` | UUID      | Leaderboard ID (FK) |
| `user_id`        | UUID      | User ID (FK)        |
| `username`       | TEXT      | Username (snapshot) |
| `score`          | DECIMAL   | User score          |
| `rank`           | INTEGER   | User rank           |
| `created_at`     | TIMESTAMP | Creation timestamp  |
| `updated_at`     | TIMESTAMP | Update timestamp    |

**Unique Constraints**: `leaderboard_id`, `user_id`

#### Table: `leaderboard_prizes`

| Column           | Type      | Description           |
| ---------------- | --------- | --------------------- |
| `id`             | UUID      | Primary key           |
| `leaderboard_id` | UUID      | Leaderboard ID (FK)   |
| `rank_from`      | INTEGER   | Rank from (inclusive) |
| `rank_to`        | INTEGER   | Rank to (inclusive)   |
| `reward`         | TEXT      | Reward description    |
| `created_at`     | TIMESTAMP | Creation timestamp    |
| `updated_at`     | TIMESTAMP | Update timestamp      |

#### Table: `leaderboard_excludes`

| Column           | Type      | Description         |
| ---------------- | --------- | ------------------- |
| `id`             | UUID      | Primary key         |
| `leaderboard_id` | UUID      | Leaderboard ID (FK) |
| `user_id`        | UUID      | User ID (FK)        |
| `created_at`     | TIMESTAMP | Creation timestamp  |
| `updated_at`     | TIMESTAMP | Update timestamp    |

### Casino Integration

#### Table: `casino_providers`

| Column       | Type      | Description            |
| ------------ | --------- | ---------------------- |
| `id`         | UUID      | Primary key            |
| `name`       | TEXT      | Provider name          |
| `slug`       | CITEXT    | Provider slug (unique) |
| `created_at` | TIMESTAMP | Creation timestamp     |
| `updated_at` | TIMESTAMP | Update timestamp       |

#### Table: `user_casino_connections`

| Column             | Type      | Description          |
| ------------------ | --------- | -------------------- |
| `id`               | UUID      | Primary key          |
| `user_id`          | UUID      | User ID (FK)         |
| `provider_id`      | UUID      | Provider ID (FK)     |
| `provider_user_id` | TEXT      | Provider user ID     |
| `connected_at`     | TIMESTAMP | Connection timestamp |
| `created_at`       | TIMESTAMP | Creation timestamp   |
| `updated_at`       | TIMESTAMP | Update timestamp     |

**Unique Constraints**: `user_id`, `provider_id`

#### Table: `user_casino_wagers`

| Column        | Type      | Description        |
| ------------- | --------- | ------------------ |
| `id`          | UUID      | Primary key        |
| `user_id`     | UUID      | User ID (FK)       |
| `provider_id` | UUID      | Provider ID (FK)   |
| `game_id`     | TEXT      | Game ID            |
| `bet_amount`  | DECIMAL   | Bet amount         |
| `win_amount`  | DECIMAL   | Win amount         |
| `wagered_at`  | TIMESTAMP | Wager timestamp    |
| `created_at`  | TIMESTAMP | Creation timestamp |
| `updated_at`  | TIMESTAMP | Update timestamp   |

#### Table: `casino_referrals`

| Column        | Type      | Description           |
| ------------- | --------- | --------------------- |
| `id`          | UUID      | Primary key           |
| `referrer_id` | UUID      | Referrer user ID (FK) |
| `referee_id`  | UUID      | Referee user ID (FK)  |
| `commission`  | DECIMAL   | Commission amount     |
| `created_at`  | TIMESTAMP | Creation timestamp    |
| `updated_at`  | TIMESTAMP | Update timestamp      |

#### Table: `subscription_referrals`

| Column          | Type      | Description             |
| --------------- | --------- | ----------------------- |
| `id`            | UUID      | Primary key             |
| `subscriber_id` | UUID      | Subscriber user ID (FK) |
| `referral_id`   | UUID      | Referral user ID (FK)   |
| `commission`    | DECIMAL   | Commission amount       |
| `created_at`    | TIMESTAMP | Creation timestamp      |
| `updated_at`    | TIMESTAMP | Update timestamp        |

### Challenges

#### Table: `challenge_templates`

| Column                 | Type        | Description           |
| ---------------------- | ----------- | --------------------- |
| `id`                   | UUID        | Primary key           |
| `title`                | TEXT        | Challenge title       |
| `description`          | TEXT (NULL) | Challenge description |
| `type`                 | ENUM        | Challenge type        |
| `service_type`         | ENUM        | Service type          |
| `check_type`           | ENUM        | Check type            |
| `general_token_reward` | DECIMAL     | General token reward  |
| `is_disabled`          | BOOLEAN     | Disabled flag         |
| `provider_id`          | UUID        | Provider ID (FK)      |
| `created_at`           | TIMESTAMP   | Creation timestamp    |
| `updated_at`           | TIMESTAMP   | Update timestamp      |

**Enums**:

- `ChallengeType`: TIME_BASED, AMOUNT_BASED, SUBSCRIBE, ARBITRARY, LOGIN, LEVEL, PROFILE, WAGER
- `WalletType`: USD, GENERAL, STREAMER, TIME_BASED, WAGER
- `CheckType`: MANUAL, AUTOMATED

**Indexes**: `title` (GIN trigram), `description` (GIN trigram), `check_type`, `type`, `service_type`, `provider_id`, `created_at`, `updated_at`

#### Table: `challenge_chains`

| Column        | Type      | Description        |
| ------------- | --------- | ------------------ |
| `id`          | UUID      | Primary key        |
| `name`        | TEXT      | Chain name         |
| `description` | TEXT      | Chain description  |
| `created_at`  | TIMESTAMP | Creation timestamp |
| `updated_at`  | TIMESTAMP | Update timestamp   |

#### Table: `challenge_chain_challenges`

| Column         | Type      | Description        |
| -------------- | --------- | ------------------ |
| `id`           | UUID      | Primary key        |
| `chain_id`     | UUID      | Chain ID (FK)      |
| `challenge_id` | UUID      | Challenge ID (FK)  |
| `created_at`   | TIMESTAMP | Creation timestamp |
| `updated_at`   | TIMESTAMP | Update timestamp   |

#### Table: `challenge_meta`

| Column         | Type      | Description        |
| -------------- | --------- | ------------------ |
| `id`           | UUID      | Primary key        |
| `challenge_id` | UUID      | Challenge ID (FK)  |
| `metadata`     | JSON      | Challenge metadata |
| `created_at`   | TIMESTAMP | Creation timestamp |
| `updated_at`   | TIMESTAMP | Update timestamp   |

#### Table: `challenge_providers`

| Column       | Type      | Description            |
| ------------ | --------- | ---------------------- |
| `id`         | UUID      | Primary key            |
| `name`       | TEXT      | Provider name          |
| `slug`       | CITEXT    | Provider slug (unique) |
| `created_at` | TIMESTAMP | Creation timestamp     |
| `updated_at` | TIMESTAMP | Update timestamp       |

#### Table: `challenge_settings`

| Column         | Type      | Description        |
| -------------- | --------- | ------------------ |
| `id`           | UUID      | Primary key        |
| `challenge_id` | UUID      | Challenge ID (FK)  |
| `settings`     | JSON      | Challenge settings |
| `created_at`   | TIMESTAMP | Creation timestamp |
| `updated_at`   | TIMESTAMP | Update timestamp   |

#### Table: `user_challenge_progress`

| Column            | Type      | Description          |
| ----------------- | --------- | -------------------- |
| `id`              | UUID      | Primary key          |
| `challenge_id`    | UUID      | Challenge ID (FK)    |
| `user_id`         | UUID      | User ID (FK)         |
| `wallet_id`       | UUID      | Wallet ID (FK)       |
| `current_amount`  | DECIMAL   | Current amount       |
| `required_amount` | DECIMAL   | Required amount      |
| `is_completed`    | BOOLEAN   | Completion flag      |
| `completed_at`    | TIMESTAMP | Completion timestamp |
| `created_at`      | TIMESTAMP | Creation timestamp   |
| `updated_at`      | TIMESTAMP | Update timestamp     |

**Unique Constraints**: `challenge_id`, `user_id`

### System Tables

#### Table: `inventory_items`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `user_id`    | UUID      | User ID (FK)       |
| `name`       | TEXT      | Item name          |
| `type`       | TEXT      | Item type          |
| `metadata`   | JSON      | Item metadata      |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Indexes**: `user_id`, `type`, `name` (GIN trigram), `created_at`, `updated_at`

#### Table: `waitlist`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `user_id`    | UUID      | User ID (FK)       |
| `email`      | CITEXT    | Email address      |
| `status`     | TEXT      | Waitlist status    |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

#### Table: `offers_exclusive`

| Column        | Type      | Description        |
| ------------- | --------- | ------------------ |
| `id`          | UUID      | Primary key        |
| `title`       | TEXT      | Offer title        |
| `description` | TEXT      | Offer description  |
| `user_id`     | UUID      | User ID (FK)       |
| `created_at`  | TIMESTAMP | Creation timestamp |
| `updated_at`  | TIMESTAMP | Update timestamp   |

#### Table: `offers_platforms`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `offer_id`   | UUID      | Offer ID (FK)      |
| `platform`   | TEXT      | Platform name      |
| `url`        | TEXT      | Platform URL       |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

#### Table: `creator_staff`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `creator_id` | UUID      | Creator ID (FK)    |
| `user_id`    | UUID      | Staff user ID (FK) |
| `role`       | TEXT      | Staff role         |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

**Unique Constraints**: `creator_id`, `user_id`

#### Table: `wallet_creator_settings`

| Column       | Type      | Description         |
| ------------ | --------- | ------------------- |
| `creator_id` | UUID      | Creator ID (FK, PK) |
| `settings`   | JSON      | Wallet settings     |
| `created_at` | TIMESTAMP | Creation timestamp  |
| `updated_at` | TIMESTAMP | Update timestamp    |

#### Table: `wallet_reset_logs`

| Column             | Type      | Description        |
| ------------------ | --------- | ------------------ |
| `id`               | UUID      | Primary key        |
| `user_id`          | UUID      | User ID (FK)       |
| `wallet_id`        | UUID      | Wallet ID (FK)     |
| `previous_balance` | DECIMAL   | Previous balance   |
| `new_balance`      | DECIMAL   | New balance        |
| `reason`           | TEXT      | Reset reason       |
| `admin_id`         | UUID      | Admin ID (FK)      |
| `created_at`       | TIMESTAMP | Creation timestamp |
| `updated_at`       | TIMESTAMP | Update timestamp   |

#### Table: `app_tokens`

| Column       | Type      | Description          |
| ------------ | --------- | -------------------- |
| `id`         | UUID      | Primary key          |
| `user_id`    | UUID      | User ID (FK)         |
| `token`      | TEXT      | Application token    |
| `scope`      | TEXT      | Token scope          |
| `expires_at` | TIMESTAMP | Expiration timestamp |
| `created_at` | TIMESTAMP | Creation timestamp   |
| `updated_at` | TIMESTAMP | Update timestamp     |

#### Table: `coming_soon`

| Column       | Type      | Description        |
| ------------ | --------- | ------------------ |
| `id`         | UUID      | Primary key        |
| `email`      | CITEXT    | Email address      |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Update timestamp   |

## 🔌 Foreign Key Relationships

### Key Relationships

1. **User → CreatorSettings**: One-to-One
2. **User → Wallet**: One-to-Many
3. **User → Transaction**: One-to-Many
4. **User → UserAchievement**: One-to-Many
5. **User → LootboxOpenHistory**: One-to-Many
6. **User → RaffleTicket**: One-to-Many
7. **User → ProductOrder**: One-to-Many
8. **User → Subscription (subscriber)**: One-to-Many
9. **User → Subscription (subscribed_to)**: One-to-Many
10. **User → Event**: One-to-Many
11. **User → LiveStream**: One-to-Many
12. **User → LiveStreamMessage**: One-to-Many
13. **User → LiveStreamWatch**: One-to-Many
14. **User → SupportTicket**: One-to-Many
15. **User → SupportTicketMessage**: One-to-Many
16. **User → Notification**: One-to-Many
17. **User → UserStatistic**: One-to-One
18. **Creator → CreatorStatistic**: One-to-One
19. **Store → StoreProduct**: One-to-Many
20. **Lootbox → LootboxItem**: One-to-Many

## 📈 Indexing Strategy

### Primary Indexes

- All tables have primary key indexes on `id` (UUID)

### Common Indexes

- `created_at` (BTree): For time-based queries
- `updated_at` (BTree): For recent updates
- `user_id` (BTree): For user-related queries
- `creator_id` (BTree): For creator-related queries

### Special Indexes

- **GIN Indexes**: For array and JSON queries
  - `users:roles:gin`
  - `users:admin_permissions:gin`
  - `users:username:gin` (trigram)
  - `users:email:gin` (trigram)
  - `creators_settings:site_title:gin_trgm`
  - `creators_settings:site_description:gin_trgm`
  - Various text search indexes using trigram

### Performance Optimization

- Use UUIDs for distributed ID generation
- Implement proper indexing for common query patterns
- Use CITEXT for case-insensitive searches
- Consider partitioning for large tables (transactions, notifications)
- Composite indexes for common query combinations

## 🔐 Security Considerations

### Sensitive Data

- Passwords are hashed (bcrypt or similar)
- Two-factor authentication secrets are encrypted
- Wallet addresses are stored in plain text
- OAuth tokens are stored with expiration
- Session data stored in Redis

### Data Protection

- Implement row-level security for multi-tenant data
- Use prepared statements to prevent SQL injection (Prisma handles this)
- Encrypt sensitive data at rest
- Implement audit logging for critical operations

## 📊 Data Migration

### Migration Process

1. Create new migration: `npm run prisma:dev:create`
2. Review migration file in `prisma/migrations/`
3. Test migration locally: `npm run prisma:dev`
4. Deploy to production: `npm run prisma:deploy`

### Best Practices

- Use descriptive migration names
- Test migrations in development before production
- Create backups before major schema changes
- Use transactions for atomic operations
