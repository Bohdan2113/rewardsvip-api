-- Add derived platform partner-status fields, captured at OAuth login (Twitch
-- broadcaster_type) and best-effort for Kick (verified / affiliate from the
-- public v2 channel endpoint). Nullable + additive: no backfill, no drops.
ALTER TABLE "users_oauth_tokens" ADD COLUMN "broadcaster_type" TEXT;
ALTER TABLE "users_oauth_tokens" ADD COLUMN "is_channel_verified" BOOLEAN;
ALTER TABLE "users_oauth_tokens" ADD COLUMN "is_channel_affiliate" BOOLEAN;
