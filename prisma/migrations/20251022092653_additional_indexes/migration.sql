-- CreateIndex
CREATE INDEX IF NOT EXISTS "achievements:description:gin" ON "achievements" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "app_tokens:token_expires_at:asc_btree" ON "app_tokens" ("token_expires_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "app_tokens:token_expires_at:desc_btree" ON "app_tokens" ("token_expires_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "casino_providers:name:gin" ON "casino_providers" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:last_complete:asc_btree" ON "challenge_meta" ("last_complete" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:last_complete:desc_btree" ON "challenge_meta" ("last_complete" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:chain_id:asc_btree" ON "challenge_meta" ("chain_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:chain_id:desc_btree" ON "challenge_meta" ("chain_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:store_challenge_id:asc_btree" ON "challenge_meta" ("store_challenge_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:store_challenge_id:desc_btree" ON "challenge_meta" ("store_challenge_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:user_id:asc_btree" ON "challenge_meta" ("user_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_meta:user_id:desc_btree" ON "challenge_meta" ("user_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_providers:name:gin" ON "challenge_providers" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_providers:casino_provider_id:asc_btree" ON "challenge_providers" ("casino_provider_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_providers:casino_provider_id:desc_btree" ON "challenge_providers" ("casino_provider_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_chain:restart_type:asc_btree" ON "challenge_settings" ("restart_type" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_chain:restart_type:desc_btree" ON "challenge_settings" ("restart_type" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_templates:title:gin" ON "challenge_templates" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "challenge_templates:description:gin" ON "challenge_templates" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "coming_soon:created_at:asc_btree" ON "coming_soon" ("created_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "coming_soon:created_at:desc_btree" ON "coming_soon" ("created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "coming_soon:updated_at:asc_btree" ON "coming_soon" ("updated_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "coming_soon:updated_at:desc_btree" ON "coming_soon" ("updated_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "events:title:gin" ON "events" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "events:description:gin" ON "events" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "faqs:created_at:asc_btree" ON "faqs" ("created_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "faqs:created_at:desc_btree" ON "faqs" ("created_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "faqs:updated_at:asc_btree" ON "faqs" ("updated_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "faqs:updated_at:desc_btree" ON "faqs" ("updated_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "leaderboards_records:referral_id:asc_btree" ON "leaderboards_records" ("subscription_referral_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "leaderboards_records:referral_id:desc_btree" ON "leaderboards_records" ("subscription_referral_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "leaderboards_records:casino_username:gin" ON "leaderboards_records" USING GIN ("casino_username" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "lootboxes_statistics:lootbox_id:asc_btree" ON "lootboxes_favorites" ("lootbox_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "lootboxes_statistics:lootbox_id:desc_btree" ON "lootboxes_favorites" ("lootbox_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "lootboxes_statistics:is_favorite:desc_btree" ON "lootboxes_favorites" ("is_favorite" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:message:gin" ON "notifications" USING GIN ("message" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:type:asc_btree" ON "notifications" ("type" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:type:desc_btree" ON "notifications" ("type" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:status:asc_btree" ON "notifications" ("status" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:status:desc_btree" ON "notifications" ("status" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:provider:asc_btree" ON "notifications" ("provider" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:provider:desc_btree" ON "notifications" ("provider" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:challenge_id:asc_btree" ON "notifications" ("challenge_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:challenge_id:desc_btree" ON "notifications" ("challenge_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:offer_exclusive_id:asc_btree" ON "notifications" ("offer_exclusive_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "notifications:offer_exclusive_id:desc_btree" ON "notifications" ("offer_exclusive_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "offer_platforms:name:gin" ON "offer_platforms" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "offers_exclusive:title:gin" ON "offers_exclusive" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "offers_exclusive:description:gin" ON "offers_exclusive" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "product-order:product_id:asc_btree" ON "product-order" ("product_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "product-order:product_id:desc_btree" ON "product-order" ("product_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "product-order:user_id:asc_btree" ON "product-order" ("user_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "product-order:user_id:desc_btree" ON "product-order" ("user_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "product-order:income:asc_btree" ON "product-order" ("income" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "product-order:income:desc_btree" ON "product-order" ("income" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle_ticket:raffle_id:asc_btree" ON "raffle_ticket" ("raffle_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle_ticket:raffle_id:desc_btree" ON "raffle_ticket" ("raffle_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle_ticket:user_id:asc_btree" ON "raffle_ticket" ("user_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle_ticket:user_id:desc_btree" ON "raffle_ticket" ("user_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "staffs:last_login_at:asc_btree" ON "staffs" ("last_login_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "staffs:last_login_at:desc_btree" ON "staffs" ("last_login_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_challenges:type:asc_btree" ON "store_challenges" ("type" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_challenges:type:desc_btree" ON "store_challenges" ("type" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_products:product_name:gin" ON "store_products" USING GIN ("product_name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_products:description:gin" ON "store_products" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_products:slug:gin" ON "store_products" USING GIN ("slug" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_products:store_id:asc_btree" ON "store_products" ("store_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_products:store_id:desc_btree" ON "store_products" ("store_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_products:rarity:asc_btree" ON "store_products" ("rarity" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "store_products:rarity:desc_btree" ON "store_products" ("rarity" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:name:gin" ON "store_raffles" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:description:gin" ON "store_raffles" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:slug:gin" ON "store_raffles" USING GIN ("slug" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:status:asc_btree" ON "store_raffles" ("status" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:status:desc_btree" ON "store_raffles" ("status" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:store_id:asc_btree" ON "store_raffles" ("store_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:store_id:desc_btree" ON "store_raffles" ("store_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:prize_id:asc_btree" ON "store_raffles" ("prize_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:prize_id:desc_btree" ON "store_raffles" ("prize_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:end_at:asc_btree" ON "store_raffles" ("end_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "raffle:end_at:desc_btree" ON "store_raffles" ("end_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "stores:slug:gin" ON "stores" USING GIN ("slug" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "stores:description:gin" ON "stores" USING GIN ("description" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "stores:status:asc_btree" ON "stores" ("status" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "stores:status:desc_btree" ON "stores" ("status" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "support_tickets:assigned_staff_id:asc_btree" ON "support_tickets" ("assigned_staff_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "support_tickets:assigned_staff_id:desc_btree" ON "support_tickets" ("assigned_staff_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "transactions:order_id:asc_btree" ON "transactions" ("order_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "transactions:order_id:desc_btree" ON "transactions" ("order_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_casino_wagers:referral_id:asc_btree" ON "users_casino_wagers" ("subscription_referral_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_casino_wagers:referral_id:desc_btree" ON "users_casino_wagers" ("subscription_referral_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_notes:user_id:asc_btree" ON "users_notes" ("user_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_notes:user_id:desc_btree" ON "users_notes" ("user_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_notes:staff_id:asc_btree" ON "users_notes" ("staff_id" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_notes:staff_id:desc_btree" ON "users_notes" ("staff_id" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_oauth_tokens:access_token_expires_at:asc_btree" ON "users_oauth_tokens" ("access_token_expires_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_oauth_tokens:access_token_expires_at:desc_btree" ON "users_oauth_tokens" ("access_token_expires_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_oauth_tokens:refresh_token_expires_at:asc_btree" ON "users_oauth_tokens" ("refresh_token_expires_at" ASC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_oauth_tokens:refresh_token_expires_at:desc_btree" ON "users_oauth_tokens" ("refresh_token_expires_at" DESC);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_settings:site_title:gin" ON "users_settings" USING GIN ("site_title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "users_settings:site_description:gin" ON "users_settings" USING GIN ("site_description" gin_trgm_ops);
