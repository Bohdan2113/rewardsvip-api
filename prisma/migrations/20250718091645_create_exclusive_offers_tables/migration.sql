-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('ACTIVE', 'DISABLED', 'LIMITED');

-- CreateEnum
CREATE TYPE "OfferPosition" AS ENUM ('TOP', 'MAIN');

-- CreateTable
CREATE TABLE "offers_exclusive" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "features" TEXT[],
    "promo_code" TEXT,
    "promo_link" TEXT,
    "status" "OfferStatus" NOT NULL DEFAULT 'ACTIVE',
    "position" "OfferPosition" NOT NULL,
    "platform_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "offers_exclusive_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offer_platforms" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "platform_ico" TEXT NOT NULL,
    "platform_url" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "offer_platforms_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "offers_exclusive:platform_id:asc_btree" ON "offers_exclusive"("platform_id" ASC);

-- CreateIndex
CREATE INDEX "offers_exclusive:platform_id:desc_btree" ON "offers_exclusive"("platform_id" DESC);

-- CreateIndex
CREATE INDEX "offers_exclusive:status:asc_btree" ON "offers_exclusive"("status" ASC);

-- CreateIndex
CREATE INDEX "offers_exclusive:status:desc_btree" ON "offers_exclusive"("status" DESC);

-- CreateIndex
CREATE INDEX "offers_exclusive:created_at:asc_btree" ON "offers_exclusive"("created_at" ASC);

-- CreateIndex
CREATE INDEX "offers_exclusive:created_at:desc_btree" ON "offers_exclusive"("created_at" DESC);

-- CreateIndex
CREATE INDEX "offers_exclusive:updated_at:asc_btree" ON "offers_exclusive"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "offers_exclusive:updated_at:desc_btree" ON "offers_exclusive"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "offer_platforms:name:asc_btree" ON "offer_platforms"("name" ASC);

-- CreateIndex
CREATE INDEX "offer_platforms:name:desc_btree" ON "offer_platforms"("name" DESC);

-- CreateIndex
CREATE INDEX "offer_platforms:created_at:asc_btree" ON "offer_platforms"("created_at" ASC);

-- CreateIndex
CREATE INDEX "offer_platforms:created_at:desc_btree" ON "offer_platforms"("created_at" DESC);

-- CreateIndex
CREATE INDEX "offer_platforms:updated_at:asc_btree" ON "offer_platforms"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "offer_platforms:updated_at:desc_btree" ON "offer_platforms"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "offer_platforms_name_key" ON "offer_platforms"("name");

-- AddForeignKey
ALTER TABLE "offers_exclusive" ADD CONSTRAINT "offers_exclusive_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "offer_platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;
