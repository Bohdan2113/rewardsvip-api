-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "username" TEXT NOT NULL,
    "avatar_url" TEXT,
    "email" TEXT NOT NULL,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "policy_aggreed" BOOLEAN NOT NULL DEFAULT false,
    "password" TEXT,
    "telegram" TEXT,
    "discord_id" TEXT,
    "discord_refresh_token" TEXT,
    "kick_id" INTEGER,
    "kick_refresh_token" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'USER',

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_discord_id_key" ON "users"("discord_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_discord_refresh_token_key" ON "users"("discord_refresh_token");

-- CreateIndex
CREATE UNIQUE INDEX "users_kick_id_key" ON "users"("kick_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_kick_refresh_token_key" ON "users"("kick_refresh_token");

-- CreateIndex
CREATE INDEX "users:created_at:asc_btree" ON "users"("created_at" ASC);

-- CreateIndex
CREATE INDEX "users:created_at:desc_btree" ON "users"("created_at" DESC);

-- CreateIndex
CREATE INDEX "users:updated_at:asc_btree" ON "users"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users:updated_at:desc_btree" ON "users"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "users:is_deleted:asc_btree" ON "users"("is_deleted" ASC);

-- CreateIndex
CREATE INDEX "users:is_deleted:desc_btree" ON "users"("is_deleted" DESC);

-- CreateIndex
CREATE INDEX "users:discord_id:asc_btree" ON "users"("discord_id" ASC);

-- CreateIndex
CREATE INDEX "users:discord_id:desc_btree" ON "users"("discord_id" DESC);

-- CreateIndex
CREATE INDEX "users:kick_id:asc_btree" ON "users"("kick_id" ASC);

-- CreateIndex
CREATE INDEX "users:kick_id:desc_btree" ON "users"("kick_id" DESC);

-- CreateIndex
CREATE INDEX "users:username:asc_btree" ON "users"("username" ASC);

-- CreateIndex
CREATE INDEX "users:username:desc_btree" ON "users"("username" DESC);

-- CreateIndex
CREATE INDEX "users:username:gin" ON "users" USING GIN ("username" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "users:email:asc_btree" ON "users"("email" ASC);

-- CreateIndex
CREATE INDEX "users:email:desc_btree" ON "users"("email" DESC);

-- CreateIndex
CREATE INDEX "users:email:gin" ON "users" USING GIN ("email" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "users:telegram:asc_btree" ON "users"("telegram" ASC);

-- CreateIndex
CREATE INDEX "users:telegram:desc_btree" ON "users"("telegram" DESC);

-- CreateIndex
CREATE INDEX "users:telegram:gin" ON "users" USING GIN ("telegram" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "users:role:asc_btree" ON "users"("role" ASC);

-- CreateIndex
CREATE INDEX "users:role:desc_btree" ON "users"("role" DESC);

-- CreateIndex
CREATE INDEX "users:username_password_btree" ON "users"("username", "password");

-- CreateIndex
CREATE INDEX "users:email_password_btree" ON "users"("email", "password");
