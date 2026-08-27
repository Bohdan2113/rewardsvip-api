-- CreateEnum
CREATE TYPE "WaitlistStatus" AS ENUM ('NEW', 'REJECTED', 'APPROVE');

-- CreateTable
CREATE TABLE "waitlist" (
    "id" SERIAL NOT NULL,
    "contact" TEXT NOT NULL,
    "status" "WaitlistStatus" NOT NULL DEFAULT 'NEW',
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_user_id_key" ON "waitlist"("user_id");

-- CreateIndex
CREATE INDEX "waitlist:status:asc_btree" ON "waitlist"("status" ASC);

-- CreateIndex
CREATE INDEX "waitlist:status:desc_btree" ON "waitlist"("status" DESC);

-- CreateIndex
CREATE INDEX "waitlist:createdAt:asc_btree" ON "waitlist"("created_at" ASC);

-- CreateIndex
CREATE INDEX "waitlist:createdAt:desc_btree" ON "waitlist"("created_at" DESC);

-- CreateIndex
CREATE INDEX "waitlist:updatedAt:asc_btree" ON "waitlist"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "waitlist:updatedAt:desc_btree" ON "waitlist"("updated_at" DESC);

-- AddForeignKey
ALTER TABLE "waitlist" ADD CONSTRAINT "waitlist_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
