# Rewards VIP Runbook

This runbook provides operational procedures for managing the Rewards VIP API system.

## 📋 Table of Contents

- [Quick Reference](#quick-reference)
- [Environment Setup](#environment-setup)
- [Deployment Procedures](#deployment-procedures)
- [Database Management](#database-management)
- [Monitoring and Alerting](#monitoring-and-alerting)
- [Troubleshooting](#troubleshooting)
- [Security Procedures](#security-procedures)
- [Backup and Recovery](#backup-and-recovery)

## 🚀 Quick Reference

### Common Commands

| Task                     | Command                     |
| ------------------------ | --------------------------- |
| Start development server | `npm run start:dev`         |
| Build application        | `npm run build`             |
| Start production server  | `npm run start`             |
| Generate Prisma client   | `npm run prisma:generate`   |
| Run migrations (dev)     | `npm run prisma:dev`        |
| Create migration (dev)   | `npm run prisma:dev:create` |
| Run migrations (prod)    | `npm run prisma:deploy`     |
| Reset database (dev)     | `npm run prisma:reset`      |
| Run seed script          | `npm run prisma:seed`       |
| Open Prisma Studio       | `npm run prisma:studio`     |
| Run tests                | `npm test`                  |
| Run linter               | `npm run lint`              |
| Fix linter issues        | `npm run lint:fix`          |
| Format code              | `npm run format`            |

### Docker Commands

| Task             | Command                  |
| ---------------- | ------------------------ |
| Start services   | `docker compose up -d`   |
| Stop services    | `docker compose down`    |
| View logs        | `docker compose logs -f` |
| Restart services | `docker compose restart` |
| Remove all       | `docker compose down -v` |

### Service Ports

| Service      | Port | Description                |
| ------------ | ---- | -------------------------- |
| API          | 4000 | NestJS application         |
| PostgreSQL   | 5432 | Database                   |
| Redis        | 6379 | Cache/Sessions/WebSocket   |
| GCS Emulator | 4443 | Local Google Cloud Storage |

## 🛠️ Environment Setup

### Prerequisites

1. **Node.js**: Version 22 or 24

   ```bash
   # Using nvm
   nvm install 24
   nvm use 24
   ```

2. **PostgreSQL**: Version 14 or higher (or use Docker)

   ```bash
   # Using Docker (recommended)
   docker compose up -d postgresql
   ```

3. **Redis**: Version 6 or higher (or use Docker)

   ```bash
   # Using Docker (recommended)
   docker compose up -d redis
   ```

### Local Development Setup

1. **Clone repository**

   ```bash
   git clone <repository-url>
   cd rewards-vip-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment**

   ```bash
   # Copy example environment file
   cp .env.example .env

   # Edit environment variables
   nano .env
   ```

4. **Start local services**

   ```bash
   # Start PostgreSQL and Redis with Docker
   docker compose up -d
   ```

5. **Set up database**

   ```bash
   # Generate Prisma client
   npm run prisma:generate

   # Run migrations (development)
   npm run prisma:dev

   # Seed database
   npm run prisma:seed
   ```

6. **Start development server**

   ```bash
   npm run start:dev
   ```

### Environment Variables

See [`.env.example`](.env.example) for the complete list of required environment variables.

#### Core Configuration

| Variable             | Description                     | Example                      |
| -------------------- | ------------------------------- | ---------------------------- |
| `PORT`               | API server port                 | `4000`                       |
| `NODE_ENV`           | Environment                     | `development` / `production` |
| `SEED_ENABLED`       | Enable database seeding         | `true` / `false`             |
| `HEALTH_CHECK_TOKEN` | Token for health check endpoint | Random string                |

#### Authentication

| Variable             | Description                 |
| -------------------- | --------------------------- |
| `JWT_SECRET`         | JWT signing secret          |
| `SESSION_SECRET`     | Session signing secret      |
| `USER_DATA_SECRET`   | User data encryption secret |
| `USER_ROOT_PASSWORD` | Root user password          |

#### Database

| Variable              | Description                        |
| --------------------- | ---------------------------------- |
| `DATABASE_URL`        | PostgreSQL connection string       |
| `DATABASE_DIRECT_URL` | Direct PostgreSQL URL (for Prisma) |
| `DATABASE_POOL_SIZE`  | Database connection pool size      |
| `REDIS_URL`           | Redis connection string            |

#### Third-Party Services

| Variable                                | Description                     |
| --------------------------------------- | ------------------------------- |
| `SENTRY_DSN`                            | Sentry error tracking DSN       |
| `GOOGLE_CLOUD_STORAGE_BUCKET_NAME`      | GCS bucket name                 |
| `GOOGLE_CLOUD_STORAGE_JSON_CREDENTIALS` | GCS service account credentials |
| `SENDGRID_API_KEY`                      | SendGrid API key                |
| `DISCORD_CLIENT_ID`                     | Discord OAuth client ID         |
| `DISCORD_CLIENT_SECRET`                 | Discord OAuth client secret     |
| `TWITCH_CLIENT_ID`                      | Twitch OAuth client ID          |
| `TWITCH_SECRET`                         | Twitch OAuth secret             |
| `KICK_CLIENT_ID`                        | Kick OAuth client ID            |
| `KICK_CLIENT_SECRET`                    | Kick OAuth client secret        |
| `GOOGLE_CLIENT_ID`                      | Google OAuth client ID          |
| `GOOGLE_SECRET`                         | Google OAuth secret             |
| `STEAM_API_KEY`                         | Steam API key                   |
| `CLOUDFLARE_ZONE_ID`                    | Cloudflare zone ID              |
| `CLOUDFLARE_API_TOKEN`                  | Cloudflare API token            |

## 🚢 Deployment Procedures

### Pre-deployment Checklist

- [ ] All tests pass: `npm test`
- [ ] Linting passes: `npm run lint`
- [ ] Build succeeds: `npm run build`
- [ ] Database migrations are up to date
- [ ] Environment variables are configured
- [ ] Docker image builds successfully
- [ ] Sentry DSN is configured
- [ ] Backup is current

### Docker Deployment

1. **Build Docker image**

   ```bash
   docker build -t rewards-vip-api:<version> .
   ```

2. **Push to registry**

   ```bash
   docker tag rewards-vip-api:<version> <registry>/rewards-vip-api:<version>
   docker push <registry>/rewards-vip-api:<version>
   ```

3. **Deploy to server**

   ```bash
   docker pull <registry>/rewards-vip-api:<version>

   docker stop rewards-vip-api || true
   docker rm rewards-vip-api || true

   docker run -d \
     --name rewards-vip-api \
     -p 4000:4000 \
     --env-file .env \
     --restart unless-stopped \
     <registry>/rewards-vip-api:<version>
   ```

### Kubernetes Deployment

1. **Update deployment manifest**

   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: rewards-vip-api
   spec:
     replicas: 3
     template:
       spec:
         containers:
           - name: rewards-vip-api
             image: <registry>/rewards-vip-api:<version>
             ports:
               - containerPort: 4000
             envFrom:
               - secretRef:
                   name: rewards-vip-api-secrets
             livenessProbe:
               httpGet:
                 path: /api/v1/common/health/live
                 port: 4000
             readinessProbe:
               httpGet:
                 path: /api/v1/common/health/ready
                 port: 4000
   ```

2. **Apply changes**

   ```bash
   kubectl apply -f deployment.yaml
   kubectl rollout status deployment/rewards-vip-api
   ```

### Application Roles

The application supports two roles controlled by the `APP_ROLE` environment variable:

| Role            | Behavior                               |
| --------------- | -------------------------------------- |
| `worker`        | Skips Prisma migrations and seeding    |
| (empty/default) | Runs migrations and seeding on startup |

## 🗄️ Database Management

### Running Migrations

```bash
# Generate Prisma client
npm run prisma:generate

# Create new migration (development)
npm run prisma:dev:create -- -n <migration-name>

# Apply migrations (development - with seed)
npm run prisma:dev

# Apply migrations (production)
npm run prisma:deploy

# Reset database (development - WARNING: drops all data)
npm run prisma:reset
```

### Database Seeding

```bash
# Run seed script
npm run prisma:seed
```

Seeding is controlled by the `SEED_ENABLED` environment variable.

### Database Inspection

```bash
# Open Prisma Studio (visual database editor)
npm run prisma:studio

# Format Prisma schema
npx prisma format

# View database schema
npx prisma db pull

# Execute raw SQL query
npx prisma db execute --query "SELECT 1"

# Generate markdown documentation
npx prisma generate --generator markdown
```

### Database Backup

```bash
# Full database backup
pg_dump -U postgres -d rewards_vip > backup.sql

# Custom format backup
pg_dump -U postgres -d rewards_vip -F c -f backup.dump

# Backup with compression
pg_dump -U postgres -d rewards_vip | gzip > backup.sql.gz
```

### Database Restore

```bash
# Restore from SQL backup
psql -U postgres -d rewards_vip < backup.sql

# Restore from custom format
pg_restore -U postgres -d rewards_vip backup.dump

# Restore from compressed backup
gunzip < backup.sql.gz | psql -U postgres -d rewards_vip
```

## 📊 Monitoring and Alerting

### Health Check Endpoints

| Endpoint               | Method | Description                   | Auth Required |
| ---------------------- | ------ | ----------------------------- | ------------- |
| `/common/health/check` | GET    | Full health check (DB, Redis) | Yes (token)   |
| `/common/health/ready` | GET    | Readiness check               | No            |
| `/common/health/live`  | GET    | Liveness check                | No            |

### Logging

The application uses Pino for structured logging. Logs are output in JSON format.

```bash
# View logs in development
npm run start:dev

# View logs in Docker
docker logs -f rewards-vip-api

# View logs in Kubernetes
kubectl logs -f deployment/rewards-vip-api
```

### Sentry Integration

The application is integrated with Sentry for error tracking and performance monitoring.

| Feature             | Configuration                          | Default      |
| ------------------- | -------------------------------------- | ------------ |
| Error Tracking      | `SENTRY_DSN`                           | Required     |
| Transaction Tracing | `SENTRY_TRACES_SAMPLE_RATE`            | 0.01 (1%)    |
| Chat Queue Tracing  | `SENTRY_CHAT_QUEUE_TRACES_SAMPLE_RATE` | 0.001 (0.1%) |
| CPU Profiling       | `SENTRY_PROFILES_SAMPLE_RATE`          | 0 (disabled) |
| Error Logs          | `SENTRY_ENABLE_LOGS`                   | false        |

### Metrics

Key metrics monitored:

- Request rate and latency
- Database query performance
- Redis cache hit rate
- Job queue length (BullMQ)
- Error rates
- Prometheus metrics (via `prom-client`)

### Bull Board (Queue UI)

BullMQ provides a web interface for monitoring job queues:

```
http://localhost:4000/bull-board
```

## 🔧 Troubleshooting

### Common Issues

#### Application Won't Start

**Issue**: Application fails to start with connection errors

**Solution**:

1. Verify database connection: `psql <database-url>`
2. Verify Redis connection: `redis-cli ping`
3. Check environment variables: `cat .env`
4. Review application logs

#### Database Connection Issues

**Issue**: Prisma connection errors

**Solution**:

```bash
# Check database status
pg_isready -h localhost -p 5432 -U postgres

# Verify connection string
echo $DATABASE_URL

# Test connection
npx prisma db execute --query "SELECT 1"

# Check pool size
echo $DATABASE_POOL_SIZE
```

#### Redis Connection Issues

**Issue**: Redis connection errors

**Solution**:

```bash
# Test Redis connection
redis-cli ping

# Check Redis configuration
redis-cli CONFIG GET maxmemory-policy

# Clear Redis cache (if needed)
redis-cli FLUSHALL
```

#### Migration Issues

**Issue**: Migration fails during deployment

**Solution**:

```bash
# Check migration status
npx prisma migrate status

# Reset database (dev only - WARNING: drops all data)
npm run prisma:reset

# Create new migration
npm run prisma:dev:create -- -n <migration-name>

# Apply migrations
npm run prisma:deploy
```

#### Memory Issues

**Issue**: Application runs out of memory

**Solution**:

```bash
# Increase Node.js memory limit (default: 3072 MB)
# Check the start script in package.json:
# "start": "node --max-old-space-size=3072 dist/src/main.js"

# Or override at runtime
node --max-old-space-size=4096 dist/src/main.js
```

### Debugging

#### Enable Debug Logging

```bash
# Enable NestJS debug logs
export DEBUG=@nestjs/core
npm run start:dev
```

#### Performance Profiling

```bash
# Start with CPU profiling
node --cpu-prof dist/src/main.js

# Process profile
node --prof-process isolate-*.log > profile.txt
```

## 🔐 Security Procedures

### Environment Variables

**Never commit** `.env` files to version control.

```bash
# Check for accidental commits
git ls-files | grep '\.env$'

# Remove if accidentally committed
git rm --cached .env
git commit -m "Remove .env from tracking"
```

### Secret Rotation

1. **Generate new secrets**

   ```bash
   # Generate session secret
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

   # Generate JWT secret
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

2. **Update environment variables**

   ```bash
   # Update in your secrets manager (Doppler, etc.)
   doppler secrets set SESSION_SECRET=<new-secret>
   ```

3. **Rotate credentials**
   - Update database password
   - Update Redis password
   - Update OAuth client secrets
   - Update API keys

### Security Scanning

```bash
# Run security audit
npm audit

# Fix vulnerabilities (carefully review changes)
npm audit fix

# Run with --force for harder-to-fix issues
npm audit fix --force
```

### Dependencies

The project uses `husky` and `lint-staged` to ensure code quality:

```bash
# Install Git hooks
npm run prepare

# Manual lint and format
npm run lint:fix
npx prettier --write "**/*.{ts,js,json,md}"
```

## 💾 Backup and Recovery

### Database Backup

```bash
# Full database backup (SQL format)
pg_dump -U postgres -d rewards_vip > backup.sql

# Custom format backup (recommended for pg_restore)
pg_dump -U postgres -d rewards_vip -F c -f backup.dump

# Backup with compression
pg_dump -U postgres -d rewards_vip | gzip > backup.sql.gz

# Backup with timestamp
pg_dump -U postgres -d rewards_vip > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Database Restore

```bash
# Restore from SQL backup
psql -U postgres -d rewards_vip < backup.sql

# Restore from custom format
pg_restore -U postgres -d rewards_vip backup.dump

# Restore from compressed backup
gunzip < backup.sql.gz | psql -U postgres -d rewards_vip
```

### Disaster Recovery

1. **Stop application**

   ```bash
   docker stop rewards-vip-api
   ```

2. **Restore database**

   ```bash
   pg_restore -U postgres -d rewards_vip backup.dump
   ```

3. **Clear Redis cache**

   ```bash
   redis-cli FLUSHALL
   ```

4. **Restart application**

   ```bash
   docker start rewards-vip-api
   # or
   docker run -d --name rewards-vip-api -p 4000:4000 --env-file .env <image>
   ```

5. **Verify health**

   ```bash
   curl http://localhost:4000/api/v1/common/health/ready
   curl -H "x-rewardsvip-health-token: <token>" http://localhost:4000/api/v1/common/health/check
   ```

### Google Cloud Storage

The application uses Google Cloud Storage for file uploads:

```bash
# List buckets
gsutil ls

# List objects in bucket
gsutil ls gs://<bucket-name>

# Download backup
gsutil cp gs://<bucket-name>/backup.sql ./backup.sql

# Upload backup
gsutil cp ./backup.sql gs://<bucket-name>/backup.sql
```

## 📞 Emergency Contacts

- **Development Team**: <dev@evoverse.io>
- **Operations**: <ops@evoverse.io>

## 📝 Appendix

### Prisma Schema Files

The database schema is split across multiple files in `prisma/schema/`:

| File                        | Entity                         |
| --------------------------- | ------------------------------ |
| `schema.prisma`             | Main schema configuration      |
| `user.prisma`               | User models and authentication |
| `wallet.prisma`             | Wallet and transaction models  |
| `achievements.prisma`       | Achievement models             |
| `lootbox.prisma`            | Lootbox models                 |
| `event.prisma`              | Event models                   |
| `live-stream.prisma`        | Live stream models             |
| `store.prisma`              | Store and product models       |
| `subscription.prisma`       | Subscription models            |
| `support-ticket.prisma`     | Support ticket models          |
| `leaderboard.prisma`        | Leaderboard models             |
| `creator-settings.prisma`   | Creator settings models        |
| `challenge-template.prisma` | Challenge models               |

### Module Organization

The application follows a modular architecture with 80+ controllers across these domains:

- **Authentication**: OAuth, session management, 2FA
- **Users**: Profile management, statistics
- **Creators**: Creator management, settings, dashboards
- **Lootboxes**: Lootbox operations, opening history
- **Raffles**: Raffle management, ticket entries
- **Stores**: Products, orders, categories
- **Events**: Event management, registrations
- **Live Streams**: Stream management, chat, leaderboards
- **Wallets**: Multi-type wallets, transactions
- **Notifications**: User notifications, email preferences
- **Support Tickets**: Ticket management
- **Achievements**: Achievement tracking
- **Leaderboards**: Casino and general leaderboards
- **Challenges**: Challenge templates, progress tracking
- **Casinos**: Casino provider integration
- **Settings**: Admin and creator settings
- **Inventories**: User inventory management
- **Exclusive Offers**: Exclusive offer management
- **Waitlist**: Waitlist management
- **FAQs**: FAQ management
- **Transactions**: Transaction management
- **Staff**: Staff management
- **Dashboards**: Dashboard data

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npx vitest run src/auth/services/auth.public.service.spec.ts
```
