/**
 * Process role for the split web/worker deployment (same image, two Cloud Run
 * services). Read from `process.env` at module-evaluation time — BEFORE Nest DI
 * exists — because the value gates which providers a module registers (see the
 * `...(IS_WORKER ? [Processor] : [])` spreads in feature modules). Cloud Run sets
 * APP_ROLE per service as a literal env var; it must NOT live in Doppler (both
 * services share one Doppler config, so a Doppler value would override the
 * per-service distinction). ConfigService.isWorker()/isWeb() expose the same
 * value at runtime after Joi validation; main.ts asserts the two agree.
 *
 * - `web`    (default): HTTP API + socket.io gateway + queue producers. The only
 *   role on the public load balancer. Runs NO BullMQ workers, schedulers,
 *   Redis-stream consumers, keyspace listeners, or chat ingestion.
 * - `worker`: BullMQ consumers + schedulers + stream-tracker consumers + the
 *   expire listener + Kick/Twitch chat ingestion. Boots the socket.io Redis
 *   adapter too, so processor emits broadcast to web-connected clients.
 */
export type AppRole = 'web' | 'worker';

export const APP_ROLE: AppRole = process.env.APP_ROLE === 'worker' ? 'worker' : 'web';
export const IS_WORKER = APP_ROLE === 'worker';
export const IS_WEB = !IS_WORKER;
