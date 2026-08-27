-- CreateTable
CREATE TABLE "coming_soon" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "redirect" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coming_soon_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "coming_soon_email_key" ON "coming_soon"("email");

-- CreateIndex
CREATE INDEX "coming_soon:created_at:asc_btree" ON "coming_soon"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "coming_soon:created_at:desc_btree" ON "coming_soon"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "coming_soon_email_idx" ON "coming_soon"("email");
