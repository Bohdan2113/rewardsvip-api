import Sentry from '@sentry/nestjs';
import SentryNode from '@sentry/profiling-node';
import 'dotenv/config';

const HIGH_VOLUME_CHAT_QUEUE_TRANSACTIONS = new Set([
  'LIVE_STREAMS_CHATS_KICK_QUEUE process',
  'LIVE_STREAMS_CHATS_TWITCH_QUEUE process',
]);

const getBooleanEnv = (name: string, defaultValue: boolean): boolean => {
  const value = process.env[name];

  if (value === undefined) {
    return defaultValue;
  }

  return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
};

const getSampleRateEnv = (name: string, defaultValue: number): number => {
  const value = Number(process.env[name]);

  if (!Number.isFinite(value)) {
    return defaultValue;
  }

  return Math.min(1, Math.max(0, value));
};

const environment = process.env.SENTRY_ENV ?? process.env.NODE_ENV ?? 'unknown';
const isStageEnvironment = ['stage', 'staging'].includes(environment.toLowerCase());
const defaultTraceSampleRate = getSampleRateEnv('SENTRY_TRACES_SAMPLE_RATE', isStageEnvironment ? 0 : 0.01);
const chatQueueTraceSampleRate = getSampleRateEnv(
  'SENTRY_CHAT_QUEUE_TRACES_SAMPLE_RATE',
  isStageEnvironment ? 0 : 0.001,
);
const profilesSampleRate = getSampleRateEnv('SENTRY_PROFILES_SAMPLE_RATE', 0);
const logsEnabled = getBooleanEnv('SENTRY_ENABLE_LOGS', false);

const integrations = [
  Sentry.nestIntegration(),
  // Sentry.httpIntegration(),
  Sentry.redisIntegration(),
  Sentry.prismaIntegration(),
  // Sentry.expressIntegration(),
  Sentry.postgresIntegration(),
];

if (logsEnabled) {
  integrations.push(Sentry.pinoIntegration(), Sentry.consoleLoggingIntegration());
}

if (profilesSampleRate > 0) {
  integrations.push(SentryNode.nodeProfilingIntegration());
}

Sentry.init({
  dsn: String(process.env.SENTRY_DSN),
  enabled: Boolean(process.env.SENTRY_DSN),

  environment,
  release: String(process.env.npm_package_version),

  sampleRate: 1.0,
  tracesSampler: ({ name }) => {
    if (HIGH_VOLUME_CHAT_QUEUE_TRANSACTIONS.has(name)) {
      return chatQueueTraceSampleRate;
    }

    return defaultTraceSampleRate;
  },
  profilesSampleRate,

  enableLogs: logsEnabled,

  integrations,
});
