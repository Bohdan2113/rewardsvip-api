-- AlterTable
ALTER TABLE "users" ADD COLUMN     "multi_accounts_detected" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "users_sessions" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,
    "ip" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "ua" TEXT NOT NULL,
    "browser" TEXT NOT NULL,
    "engine" TEXT NOT NULL,
    "os" TEXT NOT NULL,
    "device" TEXT NOT NULL,
    "cpu" TEXT NOT NULL,

    CONSTRAINT "users_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "users_sessions:created_at:asc_btree" ON "users_sessions"("created_at" ASC);

-- CreateIndex
CREATE INDEX "users_sessions:created_at:desc_btree" ON "users_sessions"("created_at" DESC);

-- CreateIndex
CREATE INDEX "users_sessions:updated_at:asc_btree" ON "users_sessions"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users_sessions:updated_at:desc_btree" ON "users_sessions"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "users_sessions:user_id:asc_btree" ON "users_sessions"("user_id" ASC);

-- CreateIndex
CREATE INDEX "users_sessions:user_id:desc_btree" ON "users_sessions"("user_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "users_sessions_user_id_ip_country_city_ua_browser_engine_os_key" ON "users_sessions"("user_id", "ip", "country", "city", "ua", "browser", "engine", "os", "device", "cpu");

-- AddForeignKey
ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
