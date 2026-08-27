-- CreateEnum
CREATE TYPE "FaqType" AS ENUM ('GENERAL', 'REWARDS', 'BONUS_HUNT');

-- CreateTable
CREATE TABLE "faqs" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "type" "FaqType" NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "faqs:type:asc_btree" ON "faqs"("type" ASC);

-- CreateIndex
CREATE INDEX "faqs:type:desc_btree" ON "faqs"("type" DESC);

-- CreateIndex
CREATE INDEX "faqs:order:asc_btree" ON "faqs"("order" ASC);

-- CreateIndex
CREATE INDEX "faqs:order:desc_btree" ON "faqs"("order" DESC);

-- CreateIndex
CREATE INDEX "faqs:title:gin" ON "faqs" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "faqs:text:gin" ON "faqs" USING GIN ("text" gin_trgm_ops);
