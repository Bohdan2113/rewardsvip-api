-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('TOURNAMENT', 'STREAM', 'RAFFLE');

-- CreateTable
CREATE TABLE "events_members" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "event_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "events_members_pkey" PRIMARY KEY ("event_id","user_id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" SERIAL NOT NULL,
    "type" "EventType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "starting_at" TIMESTAMP(3) NOT NULL,
    "ending_at" TIMESTAMP(3) NOT NULL,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "events_members:created_at:asc_btree" ON "events_members"("created_at" ASC);

-- CreateIndex
CREATE INDEX "events_members:created_at:desc_btree" ON "events_members"("created_at" DESC);

-- CreateIndex
CREATE INDEX "events_members:updated_at:asc_btree" ON "events_members"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "events_members:updated_at:desc_btree" ON "events_members"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "events_members:event_id:asc_btree" ON "events_members"("event_id" ASC);

-- CreateIndex
CREATE INDEX "events_members:event_id:desc_btree" ON "events_members"("event_id" DESC);

-- CreateIndex
CREATE INDEX "events_members:user_id:asc_btree" ON "events_members"("user_id" ASC);

-- CreateIndex
CREATE INDEX "events_members:user_id:desc_btree" ON "events_members"("user_id" DESC);

-- CreateIndex
CREATE INDEX "events:created_at:asc_btree" ON "events"("created_at" ASC);

-- CreateIndex
CREATE INDEX "events:created_at:desc_btree" ON "events"("created_at" DESC);

-- CreateIndex
CREATE INDEX "events:updated_at:asc_btree" ON "events"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "events:updated_at:desc_btree" ON "events"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "events:starting_at:asc_btree" ON "events"("starting_at" ASC);

-- CreateIndex
CREATE INDEX "events:starting_at:desc_btree" ON "events"("starting_at" DESC);

-- CreateIndex
CREATE INDEX "events:ending_at:asc_btree" ON "events"("ending_at" ASC);

-- CreateIndex
CREATE INDEX "events:ending_at:desc_btree" ON "events"("ending_at" DESC);

-- CreateIndex
CREATE INDEX "events:user_id:asc_btree" ON "events"("user_id" ASC);

-- CreateIndex
CREATE INDEX "events:user_id:desc_btree" ON "events"("user_id" DESC);

-- CreateIndex
CREATE INDEX "events:type:asc_btree" ON "events"("type" ASC);

-- CreateIndex
CREATE INDEX "events:type:desc_btree" ON "events"("type" DESC);

-- AddForeignKey
ALTER TABLE "events_members" ADD CONSTRAINT "events_members_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events_members" ADD CONSTRAINT "events_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER SEQUENCE stores_id_seq RESTART WITH 100;
INSERT INTO stores (owner_id, type, slug) SELECT id, 'STREAMER', LOWER(username) FROM users;
