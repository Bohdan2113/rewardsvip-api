import Joi from 'joi';
import { AppEnvSchema } from './config.interface';

const sendgridTemplateId = Joi.string().required().pattern(/^d-/);

export const AppEnvSchemaValidator = Joi.object<AppEnvSchema, true>({
  // COMMON
  PORT: Joi.number().required().port(),
  METRICS_PORT: Joi.number().port().optional().default(9091),
  SEED_ENABLED: Joi.boolean().required(),
  // Split web/worker deployment. Defaults to 'web' so local dev and any service
  // without the env set behaves as the API. Cloud Run sets it per service.
  APP_ROLE: Joi.string().valid('web', 'worker').default('web'),
  NODE_ENV: Joi.string().required().valid('development', 'stage', 'production'),

  // SENTRY
  SENTRY_DSN: Joi.string()
    .optional()
    .allow('')
    .uri({ scheme: ['http', 'https'] }),

  // CORS
  APP_BE_ORIGIN: Joi.string()
    .required()
    .uri({ scheme: ['http', 'https'] }),
  APP_FE_ORIGIN: Joi.string()
    .required()
    .uri({ scheme: ['http', 'https'] }),
  APP_FE_ORIGIN_ADMIN: Joi.string()
    .required()
    .uri({ scheme: ['http', 'https'] }),
  APP_FE_LANDING_ORIGIN: Joi.string()
    .required()
    .uri({ scheme: ['http', 'https'] }),

  // SECRET
  JWT_SECRET: Joi.string().required().min(20).max(100),
  SESSION_SECRET: Joi.string().required().min(20).max(100),
  USER_DATA_SECRET: Joi.string().required().min(20).max(100),
  USER_ROOT_PASSWORD: Joi.string().required().min(10).max(20),
  HEALTH_CHECK_TOKEN: Joi.string().required().min(32).max(256),

  // DATABASE
  REDIS_URL: Joi.string()
    .required()
    .uri({ scheme: ['redis', 'rediss'] }),
  DATABASE_URL: Joi.string()
    .required()
    .uri({ scheme: ['postgresql', 'postgres'] }),
  DATABASE_DIRECT_URL: Joi.string()
    .optional()
    .uri({ scheme: ['postgresql', 'postgres'] }),
  DATABASE_POOL_SIZE: Joi.number().integer().optional().min(1).max(1000).default(10),

  // GOOGLE CLOUD
  GOOGLE_CLOUD_STORAGE_BUCKET_NAME: Joi.string().required(),
  GOOGLE_CLOUD_STORAGE_JSON_CREDENTIALS: Joi.string().optional().allow(''),

  // SENDGRID
  SENDGRID_API_KEY: Joi.string().required(),
  SENDGRID_FROM_EMAIL: Joi.string().required().email(),
  SENDGRID_FROM_NAME: Joi.string().optional().default('RewardsVIP'),
  SENDGRID_COMING_SOON_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_VERIFY_EMAIL_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_FORGOT_PASSWORD_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_TWO_FACTOR_EMAIL_CODE_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_SYS_NEW_LOGIN_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_SYS_PASSWORD_CHANGED_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_SYS_2FA_ENABLED_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_SYS_2FA_DISABLED_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_RAFFLE_WON_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_LEADERBOARD_PLACEMENT_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_STORE_PURCHASE_CONFIRMED_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_SUPPORT_TICKET_NEW_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_SUPPORT_TICKET_ASSIGNED_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_LIVE_STREAM_STARTED_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_REFERRAL_APPROVED_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_CHALLENGE_WAGER_WIN_TEMPLATE_ID: sendgridTemplateId,
  SENDGRID_CHALLENGE_WIN_TEMPLATE_ID: sendgridTemplateId,

  // STEAM
  STEAM_API_KEY: Joi.string().required(),

  // DISCORD
  DISCORD_CLIENT_ID: Joi.string().required(),
  DISCORD_CLIENT_SECRET: Joi.string().required(),

  // KICK
  KICK_CLIENT_ID: Joi.string().required(),
  KICK_CLIENT_SECRET: Joi.string().required(),

  // TWITCH
  TWITCH_CLIENT_ID: Joi.string().required(),
  TWITCH_SECRET: Joi.string().required(),
  TWITCH_HMAC_SECRET: Joi.string().required(),

  // GOOGLE
  GOOGLE_CLIENT_ID: Joi.string().required(),
  GOOGLE_SECRET: Joi.string().required(),

  // CLOUDFLARE
  CLOUDFLARE_ZONE_ID: Joi.string().required(),
  CLOUDFLARE_API_TOKEN: Joi.string().required(),

  // STREAM TRACKING
  CONSUMER_COUNT: Joi.number().required().integer().positive(),

  // STREAM PROXY
  STREAM_PROXY_HMAC_SECRET: Joi.string().required().min(20),
  STREAM_PROXY_ADMIN_TOKEN: Joi.string().required().min(20),
  STREAM_PROXY_ORIGIN: Joi.string()
    .required()
    .uri({ scheme: ['https'] }),
  STREAM_PROXY_CONTROL_URL: Joi.string()
    .required()
    .uri({ scheme: ['http', 'https'] }),
});
