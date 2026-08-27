-- CreateIndex
-- Composite index for the per-chat-message referral lookup run by the casino chat
-- handlers (shuffle/luxdrop onChatMessage and referrals.*.service), which filter
-- subscriptions_referrals by casino_username + status. The existing single-column
-- indexes don't cover the combined predicate; this targets the 305ms-avg / 10.2s-max
-- findFirst that was holding pool connections during the 2026-06-19 pool-starvation
-- incident. IF NOT EXISTS so prod can pre-create it CONCURRENTLY to avoid a write lock.
CREATE INDEX IF NOT EXISTS "subscriptions_referrals:casino_username_status:btree" ON "subscriptions_referrals"("casino_username", "status");
