-- DropIndex
DROP INDEX "achievements:created_at:desc_btree";

-- DropIndex
DROP INDEX "achievements:store_id:desc_btree";

-- DropIndex
DROP INDEX "achievements:updated_at:desc_btree";

-- DropIndex
DROP INDEX "app_tokens:created_at:desc_btree";

-- DropIndex
DROP INDEX "app_tokens:provider:desc_btree";

-- DropIndex
DROP INDEX "app_tokens:rate_limit:desc_btree";

-- DropIndex
DROP INDEX "app_tokens:rate_spent:desc_btree";

-- DropIndex
DROP INDEX "app_tokens:token_expires_at:desc_btree";

-- DropIndex
DROP INDEX "app_tokens:updated_at:desc_btree";

-- DropIndex
DROP INDEX "casino_providers:created_at:desc_btree";

-- DropIndex
DROP INDEX "casino_providers:creator_id:desc_btree";

-- DropIndex
DROP INDEX "casino_providers:default:desc_btree";

-- DropIndex
DROP INDEX "casino_providers:type:desc_btree";

-- DropIndex
DROP INDEX "users_casino_providerscasino_connections:updated_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain_challenges:chainId:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain_challenges:challengeId:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain_challenges:created_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain_challenges:order:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain_challenges:updated_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_chains:created_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_chains:storeId:desc_btree";

-- DropIndex
DROP INDEX "challenge_chains:type:desc_btree";

-- DropIndex
DROP INDEX "challenge_chains:updated_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_meta:chain_id:desc_btree";

-- DropIndex
DROP INDEX "challenge_meta:created_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_meta:last_complete:desc_btree";

-- DropIndex
DROP INDEX "challenge_meta:store_challenge_id:desc_btree";

-- DropIndex
DROP INDEX "challenge_meta:updated_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_meta:user_id:desc_btree";

-- DropIndex
DROP INDEX "challenge_providers:casino_provider_id:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain:chainId:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain:challengeId:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain:created_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain:restart_type:desc_btree";

-- DropIndex
DROP INDEX "challenge_chain:updated_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_templates:check_type:desc_btree";

-- DropIndex
DROP INDEX "challenge_templates:created_at:desc_btree";

-- DropIndex
DROP INDEX "challenge_templates:provider_id:desc_btree";

-- DropIndex
DROP INDEX "challenge_templates:service_type:desc_btree";

-- DropIndex
DROP INDEX "challenge_templates:type:desc_btree";

-- DropIndex
DROP INDEX "challenge_templates:updated_at:desc_btree";

-- DropIndex
DROP INDEX "coming_soon:created_at:desc_btree";

-- DropIndex
DROP INDEX "coming_soon:email:desc_btree";

-- DropIndex
DROP INDEX "coming_soon:updated_at:desc_btree";

-- DropIndex
DROP INDEX "creators_settings:maintance_mode:desc_btree";

-- DropIndex
DROP INDEX "users_settings:created_at:desc_btree";

-- DropIndex
DROP INDEX "users_settings:updated_at:desc_btree";

-- DropIndex
DROP INDEX "creators_settings_metadata:created_at:desc_btree";

-- DropIndex
DROP INDEX "creators_settings_metadata:updated_at:desc_btree";

-- DropIndex
DROP INDEX "events:created_at:desc_btree";

-- DropIndex
DROP INDEX "events:ending_at:desc_btree";

-- DropIndex
DROP INDEX "events:platform:desc_btree";

-- DropIndex
DROP INDEX "events:starting_at:desc_btree";

-- DropIndex
DROP INDEX "events:type:desc_btree";

-- DropIndex
DROP INDEX "events:updated_at:desc_btree";

-- DropIndex
DROP INDEX "events:user_id:desc_btree";

-- DropIndex
DROP INDEX "experience_levels:created_at:desc_btree";

-- DropIndex
DROP INDEX "experience_levels:points:desc_btree";

-- DropIndex
DROP INDEX "experience_levels:updated_at:desc_btree";

-- DropIndex
DROP INDEX "faqs:created_at:desc_btree";

-- DropIndex
DROP INDEX "faqs:creator_id:desc_btree";

-- DropIndex
DROP INDEX "faqs:order:desc_btree";

-- DropIndex
DROP INDEX "faqs:type:desc_btree";

-- DropIndex
DROP INDEX "faqs:updated_at:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:created_at:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:is_deleted:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:price:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:source:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:store_product_id:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:store_raffle_id:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:updated_at:desc_btree";

-- DropIndex
DROP INDEX "inventories_items:user_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:created_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:creator_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:ended_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:name:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:positions_summary_cash:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:positions_summary_points:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:positions_total_count:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:provider_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:started_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards:updated_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_excludes:created_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_excludes:creator_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_excludes:leaderboard_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_excludes:provider_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_excludes:type:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_excludes:updated_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:casino_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:casino_username:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:created_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:leaderboard_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:order:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:prize_paid:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:provider_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:referral_id:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:updated_at:desc_btree";

-- DropIndex
DROP INDEX "leaderboards_records:wagered:desc_btree";

-- DropIndex
DROP INDEX "live_streams:created_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams:creator_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams:is_casino:desc_btree";

-- DropIndex
DROP INDEX "live_streams:is_live:desc_btree";

-- DropIndex
DROP INDEX "live_streams:is_mature:desc_btree";

-- DropIndex
DROP INDEX "live_streams:provider:desc_btree";

-- DropIndex
DROP INDEX "live_streams:title:desc_btree";

-- DropIndex
DROP INDEX "live_streams:updated_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams:viewers_count:desc_btree";

-- DropIndex
DROP INDEX "live_streams_bans:banned_until:desc_btree";

-- DropIndex
DROP INDEX "live_streams_bans:created_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_bans:live_stream_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams_bans:updated_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_bans:user_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards:created_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards:ended_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards:name:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards:period:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards:started_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards:updated_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards_records:created_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards_records:leaderboard_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards_records:order:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards_records:prize_paid:desc_btree";

-- DropIndex
DROP INDEX "live_streams_leaderboards_records:updated_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_messages:created_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_messages:is_pinned:desc_btree";

-- DropIndex
DROP INDEX "live_streams_messages:live_stream_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams_messages:provider:desc_btree";

-- DropIndex
DROP INDEX "live_streams_messages:sender_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams_messages:updated_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_watches:created_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_watches:live_stream_id:desc_btree";

-- DropIndex
DROP INDEX "live_streams_watches:updated_at:desc_btree";

-- DropIndex
DROP INDEX "live_streams_watches:user_id:desc_btree";

-- DropIndex
DROP INDEX "lootbox_open_histories:created_at:desc_btree";

-- DropIndex
DROP INDEX "lootbox_open_histories:lootbox_id:desc_btree";

-- DropIndex
DROP INDEX "lootbox_open_histories:lootbox_version:desc_btree";

-- DropIndex
DROP INDEX "lootbox_open_histories:product_price:desc_btree";

-- DropIndex
DROP INDEX "lootbox_open_histories:store_product_id:desc_btree";

-- DropIndex
DROP INDEX "lootbox_open_histories:updated_at:desc_btree";

-- DropIndex
DROP INDEX "lootbox_open_histories:user_id:desc_btree";

-- DropIndex
DROP INDEX "lootboxes:created_at:desc_btree";

-- DropIndex
DROP INDEX "lootboxes:is_deleted:desc_btree";

-- DropIndex
DROP INDEX "lootboxes:mark:desc_btree";

-- DropIndex
DROP INDEX "lootboxes:name:desc_btree";

-- DropIndex
DROP INDEX "lootboxes:slug:desc_btree";

-- DropIndex
DROP INDEX "lootboxes:updated_at:desc_btree";

-- DropIndex
DROP INDEX "lootboxes:user_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:challenge_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:createdAt:desc_btree";

-- DropIndex
DROP INDEX "notifications:event_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:leaderboard_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:lootbox_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:offer_exclusive_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:provider:desc_btree";

-- DropIndex
DROP INDEX "notifications:raffle_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:status:desc_btree";

-- DropIndex
DROP INDEX "notifications:store_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:store_product_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:subscription_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:transaction_id:desc_btree";

-- DropIndex
DROP INDEX "notifications:type:desc_btree";

-- DropIndex
DROP INDEX "notifications:updatedAt:desc_btree";

-- DropIndex
DROP INDEX "offer_platforms:created_at:desc_btree";

-- DropIndex
DROP INDEX "offer_platforms:creator_id:desc_btree";

-- DropIndex
DROP INDEX "offer_platforms:name:desc_btree";

-- DropIndex
DROP INDEX "offer_platforms:updated_at:desc_btree";

-- DropIndex
DROP INDEX "offers_exclusive:created_at:desc_btree";

-- DropIndex
DROP INDEX "offers_exclusive:creator_id:desc_btree";

-- DropIndex
DROP INDEX "offers_exclusive:status:desc_btree";

-- DropIndex
DROP INDEX "offers_exclusive:updated_at:desc_btree";

-- DropIndex
DROP INDEX "product-order:created_at:desc_btree";

-- DropIndex
DROP INDEX "product-order:income:desc_btree";

-- DropIndex
DROP INDEX "product-order:inventory_item_id:desc_btree";

-- DropIndex
DROP INDEX "product-order:product_id:desc_btree";

-- DropIndex
DROP INDEX "product-order:support_ticket_id:desc_btree";

-- DropIndex
DROP INDEX "product-order:updated_at:desc_btree";

-- DropIndex
DROP INDEX "product-order:user_id:desc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:created_at:desc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:is_winner_raffle_id:asc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:is_winner_raffle_id:desc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:raffle_id:desc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:updated_at:asc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:updated_at:desc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:user_id:desc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:user_id_raffle_id:asc_btree";

-- DropIndex
DROP INDEX "raffle_ticket:user_id_raffle_id:desc_btree";

-- DropIndex
DROP INDEX "staffs:created_at:desc_btree";

-- DropIndex
DROP INDEX "staffs:creator_id:desc_btree";

-- DropIndex
DROP INDEX "staffs:last_login_at:desc_btree";

-- DropIndex
DROP INDEX "staffs:member_id:desc_btree";

-- DropIndex
DROP INDEX "staffs:updated_at:desc_btree";

-- DropIndex
DROP INDEX "store_challenges:achievements_id:desc_btree";

-- DropIndex
DROP INDEX "store_challenges:created_at:desc_btree";

-- DropIndex
DROP INDEX "store_challenges:status:desc_btree";

-- DropIndex
DROP INDEX "store_challenges:store_id:desc_btree";

-- DropIndex
DROP INDEX "store_challenges:task_template_id:desc_btree";

-- DropIndex
DROP INDEX "store_challenges:type:desc_btree";

-- DropIndex
DROP INDEX "store_challenges:updated_at:desc_btree";

-- DropIndex
DROP INDEX "store_products:created_at:desc_btree";

-- DropIndex
DROP INDEX "store_products:rarity:desc_btree";

-- DropIndex
DROP INDEX "store_products:slug:desc_btree";

-- DropIndex
DROP INDEX "store_products:status:desc_btree";

-- DropIndex
DROP INDEX "store_products:store_id:desc_btree";

-- DropIndex
DROP INDEX "store_products:type:desc_btree";

-- DropIndex
DROP INDEX "store_products:updated_at:desc_btree";

-- DropIndex
DROP INDEX "raffle:created_at:desc_btree";

-- DropIndex
DROP INDEX "raffle:end_at:desc_btree";

-- DropIndex
DROP INDEX "raffle:owner_id:desc_btree";

-- DropIndex
DROP INDEX "raffle:prize_id:desc_btree";

-- DropIndex
DROP INDEX "raffle:slug:asc_btree";

-- DropIndex
DROP INDEX "raffle:slug:desc_btree";

-- DropIndex
DROP INDEX "raffle:start_at:desc_btree";

-- DropIndex
DROP INDEX "raffle:status:desc_btree";

-- DropIndex
DROP INDEX "raffle:store_id:desc_btree";

-- DropIndex
DROP INDEX "raffle:type:desc_btree";

-- DropIndex
DROP INDEX "raffle:updated_at:asc_btree";

-- DropIndex
DROP INDEX "raffle:updated_at:desc_btree";

-- DropIndex
DROP INDEX "subscriptions:created_at:desc_btree";

-- DropIndex
DROP INDEX "subscriptions:order:desc_btree";

-- DropIndex
DROP INDEX "subscriptions:subscriber_id:desc_btree";

-- DropIndex
DROP INDEX "subscriptions:subscriber_to_id:desc_btree";

-- DropIndex
DROP INDEX "subscriptions:updated_at:desc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:casino_id:desc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:casino_username:desc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:created_at:desc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:provider_id:desc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:status:desc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:subscription_id:desc_btree";

-- DropIndex
DROP INDEX "subscriptions_referrals:updated_at:desc_btree";

-- DropIndex
DROP INDEX "support_ticket_categories:created_at:desc_btree";

-- DropIndex
DROP INDEX "support_ticket_categories:creator_id:desc_btree";

-- DropIndex
DROP INDEX "support_ticket_categories:updated_at:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:assigned_staff_id:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:created_at:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:creator_id:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:priority:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:status:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:title:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:type:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:updated_at:desc_btree";

-- DropIndex
DROP INDEX "support_tickets:user_id:desc_btree";

-- DropIndex
DROP INDEX "support_tickets_messages:created_at:desc_btree";

-- DropIndex
DROP INDEX "support_tickets_messages:is_read:desc_btree";

-- DropIndex
DROP INDEX "support_tickets_messages:replied_message_id:desc_btree";

-- DropIndex
DROP INDEX "support_tickets_messages:sender_id:desc_btree";

-- DropIndex
DROP INDEX "support_tickets_messages:ticket_id:desc_btree";

-- DropIndex
DROP INDEX "support_tickets_messages:updated_at:desc_btree";

-- DropIndex
DROP INDEX "transactions:created_at:desc_btree";

-- DropIndex
DROP INDEX "transactions:inventory_item_id:desc_btree";

-- DropIndex
DROP INDEX "transactions:order_id:desc_btree";

-- DropIndex
DROP INDEX "transactions:tag:desc_btree";

-- DropIndex
DROP INDEX "transactions:type:desc_btree";

-- DropIndex
DROP INDEX "transactions:updated_at:asc_btree";

-- DropIndex
DROP INDEX "transactions:updated_at:desc_btree";

-- DropIndex
DROP INDEX "transactions:user_challenge_progress_id:desc_btree";

-- DropIndex
DROP INDEX "transactions:walletId:desc_btree";

-- DropIndex
DROP INDEX "user-achievements:created_at:desc_btree";

-- DropIndex
DROP INDEX "user-achievements:subscriber_id:desc_btree";

-- DropIndex
DROP INDEX "user-achievements:subscriber_to_id:desc_btree";

-- DropIndex
DROP INDEX "user-achievements:updated_at:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:completed_at:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:created_at:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:progress_amount:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:progress_duration:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:status:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:status_payment:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:store_challenge_id:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:updated_at:desc_btree";

-- DropIndex
DROP INDEX "user_challenges:wallet_id:desc_btree";

-- DropIndex
DROP INDEX "users:created_at:desc_btree";

-- DropIndex
DROP INDEX "users:email:asc_btree";

-- DropIndex
DROP INDEX "users:email:desc_btree";

-- DropIndex
DROP INDEX "users:is_approved:desc_btree";

-- DropIndex
DROP INDEX "users:is_deleted:desc_btree";

-- DropIndex
DROP INDEX "users:is_faux:desc_btree";

-- DropIndex
DROP INDEX "users:is_live:desc_btree";

-- DropIndex
DROP INDEX "users:is_online:desc_btree";

-- DropIndex
DROP INDEX "users:updated_at:desc_btree";

-- DropIndex
DROP INDEX "users:username:asc_btree";

-- DropIndex
DROP INDEX "users:username:desc_btree";

-- DropIndex
DROP INDEX "users_casino_connections:created_at:desc_btree";

-- DropIndex
DROP INDEX "users_casino_connections:provider_id:desc_btree";

-- DropIndex
DROP INDEX "users_casino_connections:updated_at:desc_btree";

-- DropIndex
DROP INDEX "users_casino_connections:user_id:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:casino_id:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:casino_username:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:created_at:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:creator_id:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:provider_id:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:referral_id:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:updated_at:desc_btree";

-- DropIndex
DROP INDEX "users_casino_wagers:wagered:desc_btree";

-- DropIndex
DROP INDEX "users_notes:created_at:desc_btree";

-- DropIndex
DROP INDEX "users_notes:staff_id:desc_btree";

-- DropIndex
DROP INDEX "users_notes:subscription_id:desc_btree";

-- DropIndex
DROP INDEX "users_notes:updated_at:desc_btree";

-- DropIndex
DROP INDEX "users_notes:user_id:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:access_token_expires_at:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:account_id:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:account_slug:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:created_at:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:provider:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:refresh_token_expires_at:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:updated_at:desc_btree";

-- DropIndex
DROP INDEX "users_oauth_tokens:user_id:desc_btree";

-- DropIndex
DROP INDEX "users_sessions:created_at:desc_btree";

-- DropIndex
DROP INDEX "users_sessions:updated_at:desc_btree";

-- DropIndex
DROP INDEX "users_sessions:user_id:desc_btree";

-- DropIndex
DROP INDEX "waitlist:createdAt:desc_btree";

-- DropIndex
DROP INDEX "waitlist:status:desc_btree";

-- DropIndex
DROP INDEX "waitlist:updatedAt:desc_btree";

-- DropIndex
DROP INDEX "waitlist:user_id:desc_btree";

-- DropIndex
DROP INDEX "wallet_creator_settings:created_at:desc_btree";

-- DropIndex
DROP INDEX "wallet_creator_settings:store_id:desc_btree";

-- DropIndex
DROP INDEX "wallet_creator_settings:type:desc_btree";

-- DropIndex
DROP INDEX "wallet_creator_settings:updated_at:desc_btree";

-- DropIndex
DROP INDEX "wallet_reset_log:created_at:desc_btree";

-- DropIndex
DROP INDEX "wallet_reset_log:store_id:desc_btree";

-- DropIndex
DROP INDEX "wallet_reset_log:updated_at:desc_btree";

-- DropIndex
DROP INDEX "wallets:created_at:desc_btree";

-- DropIndex
DROP INDEX "wallets:store_id:desc_btree";

-- DropIndex
DROP INDEX "wallets:type:desc_btree";

-- DropIndex
DROP INDEX "wallets:type_store_id:btree";

-- DropIndex
DROP INDEX "wallets:type_user_id:btree";

-- DropIndex
DROP INDEX "wallets:updated_at:desc_btree";

-- DropIndex
DROP INDEX "wallets:user_id:desc_btree";

-- CreateIndex
CREATE INDEX "inventories_items:store_product_id:btree" ON "inventories_items"("store_product_id");

-- CreateIndex
CREATE INDEX "leaderboards:is_primary:btree" ON "leaderboards"("is_primary");

-- CreateIndex
CREATE INDEX "leaderboards:is_completed:btree" ON "leaderboards"("is_completed");

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:is_paused:btree" ON "live_streams_leaderboards"("is_paused");

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:is_primary:btree" ON "live_streams_leaderboards"("is_primary");

-- CreateIndex
CREATE INDEX "live_streams_leaderboards:is_completed:btree" ON "live_streams_leaderboards"("is_completed");

-- CreateIndex
CREATE INDEX "lootbox_open_histories:is_sold:btree" ON "lootbox_open_histories"("is_sold");

-- CreateIndex
CREATE INDEX "raffle_ticket:is_winner:btree" ON "raffle_ticket"("is_winner");

-- CreateIndex
CREATE INDEX "store_products:is_deleted:btree" ON "store_products"("is_deleted");

-- CreateIndex
CREATE INDEX "subscriptions_referrals:casino_username:btree" ON "subscriptions_referrals"("casino_username");

-- CreateIndex
CREATE INDEX "users_oauth_tokens:is_faux:btree" ON "users_oauth_tokens"("is_faux");

-- CreateIndex
CREATE INDEX "users_oauth_tokens:is_verified:btree" ON "users_oauth_tokens"("is_verified");

-- CreateIndex
CREATE INDEX "users_sessions:is_deleted:btree" ON "users_sessions"("is_deleted");

-- RenameIndex
ALTER INDEX "achievements:description:gin" RENAME TO "achievements:description:gin_trgm";

-- RenameIndex
ALTER INDEX "casino_providers:name:gin" RENAME TO "casino_providers:name:gin_trgm";

-- RenameIndex
ALTER INDEX "casino_providers:short_code:gin" RENAME TO "casino_providers:short_code:gin_trgm";

-- RenameIndex
ALTER INDEX "challenge_providers:name:gin" RENAME TO "challenge_providers:name:gin_trgm";

-- RenameIndex
ALTER INDEX "challenge_templates:description:gin" RENAME TO "challenge_templates:description:gin_trgm";

-- RenameIndex
ALTER INDEX "challenge_templates:title:gin" RENAME TO "challenge_templates:title:gin_trgm";

-- RenameIndex
ALTER INDEX "creators_settings:site_description:gin" RENAME TO "creators_settings:site_description:gin_trgm";

-- RenameIndex
ALTER INDEX "creators_settings:site_title:gin" RENAME TO "creators_settings:site_title:gin_trgm";

-- RenameIndex
ALTER INDEX "faqs:text:gin" RENAME TO "faqs:text:gin_trgm";

-- RenameIndex
ALTER INDEX "faqs:title:gin" RENAME TO "faqs:title:gin_trgm";

-- RenameIndex
ALTER INDEX "product-order_status_idx" RENAME TO "product-order:status:btree";

-- RenameIndex
ALTER INDEX "product-order_user_id_status_idx" RENAME TO "product-order:user_id_status:btree";

-- RenameIndex
ALTER INDEX "store_challenges:description:gin" RENAME TO "store_challenges:description:gin_trgm";

-- RenameIndex
ALTER INDEX "store_challenges:title:gin" RENAME TO "store_challenges:title:gin_trgm";

-- RenameIndex
ALTER INDEX "store_products_product_name_store_id_idx" RENAME TO "store_products:product_name_store_id:btree";

-- RenameIndex
ALTER INDEX "store_products_store_id_status_slug_idx" RENAME TO "store_products:store_id_status_slug:btree";

-- RenameIndex
ALTER INDEX "user_challenges:user_id_status:asc_btree" RENAME TO "user_challenges:user_id_status:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:provider_casino_id:asc_btree" RENAME TO "users_casino_wagers:provider_casino_id:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:provider_casino_username:asc_btree" RENAME TO "users_casino_wagers:provider_casino_username:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:provider_creator_id:asc_btree" RENAME TO "users_casino_wagers:provider_creator_id:btree";
