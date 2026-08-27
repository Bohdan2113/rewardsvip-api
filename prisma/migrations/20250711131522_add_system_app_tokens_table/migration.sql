-- CreateTable
CREATE TABLE "app_tokens" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provider" "ProviderEnum" NOT NULL,
    "access_token" TEXT NOT NULL,
    "token_expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "app_tokens:created_at:asc_btree" ON "app_tokens"("created_at" ASC);

-- CreateIndex
CREATE INDEX "app_tokens:created_at:desc_btree" ON "app_tokens"("created_at" DESC);

-- CreateIndex
CREATE INDEX "app_tokens:updated_at:asc_btree" ON "app_tokens"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "app_tokens:updated_at:desc_btree" ON "app_tokens"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "app_tokens:provider:asc_btree" ON "app_tokens"("provider" ASC);

-- CreateIndex
CREATE INDEX "app_tokens:provider:desc_btree" ON "app_tokens"("provider" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "app_tokens_provider_key" ON "app_tokens"("provider");
