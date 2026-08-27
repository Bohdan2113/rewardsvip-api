-- CreateTable
CREATE TABLE "public"."users_settings" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,
    "maintance_mode" BOOLEAN NOT NULL DEFAULT false,
    "site_title" TEXT,
    "site_description" TEXT,
    "site_primary_color" TEXT NOT NULL DEFAULT '#0000FF',
    "site_icon_url" TEXT,
    "site_banner_url" TEXT,
    "kick_url" TEXT,
    "twitch_url" TEXT,
    "discord_url" TEXT,
    "twitter_url" TEXT,
    "instagram_url" TEXT,

    CONSTRAINT "users_settings_pkey" PRIMARY KEY ("user_id")
);

-- CreateIndex
CREATE INDEX "users_settings:created_at:asc_btree" ON "public"."users_settings"("created_at" ASC);

-- CreateIndex
CREATE INDEX "users_settings:created_at:desc_btree" ON "public"."users_settings"("created_at" DESC);

-- CreateIndex
CREATE INDEX "users_settings:updated_at:asc_btree" ON "public"."users_settings"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users_settings:updated_at:desc_btree" ON "public"."users_settings"("updated_at" DESC);

-- AddForeignKey
ALTER TABLE "public"."users_settings" ADD CONSTRAINT "users_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "users_settings" ("user_id") SELECT "id" FROM "users";
