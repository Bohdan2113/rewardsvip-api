-- CreateEnum
CREATE TYPE "public"."SupportTicketStatus" AS ENUM ('OPENED', 'IN_PROGRESS', 'RESOLVED');

-- CreateEnum
CREATE TYPE "public"."SupportTicketPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateTable
CREATE TABLE "public"."support_tickets_messages" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "ticket_id" INTEGER NOT NULL,
    "sender_id" INTEGER NOT NULL,
    "message" TEXT NOT NULL,
    "image_url" TEXT,

    CONSTRAINT "support_tickets_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."support_tickets" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "title" TEXT NOT NULL,
    "status" "public"."SupportTicketStatus" NOT NULL DEFAULT 'OPENED',
    "priority" "public"."SupportTicketPriority" NOT NULL DEFAULT 'LOW',
    "creator_id" INTEGER,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "support_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "support_tickets_messages:created_at:asc_btree" ON "public"."support_tickets_messages"("created_at" ASC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:created_at:desc_btree" ON "public"."support_tickets_messages"("created_at" DESC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:updated_at:asc_btree" ON "public"."support_tickets_messages"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:updated_at:desc_btree" ON "public"."support_tickets_messages"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:sender_id:asc_btree" ON "public"."support_tickets_messages"("sender_id" ASC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:sender_id:desc_btree" ON "public"."support_tickets_messages"("sender_id" DESC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:ticket_id:asc_btree" ON "public"."support_tickets_messages"("ticket_id" ASC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:ticket_id:desc_btree" ON "public"."support_tickets_messages"("ticket_id" DESC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:message:gin" ON "public"."support_tickets_messages" USING GIN ("message" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "support_tickets:created_at:asc_btree" ON "public"."support_tickets"("created_at" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:created_at:desc_btree" ON "public"."support_tickets"("created_at" DESC);

-- CreateIndex
CREATE INDEX "support_tickets:updated_at:asc_btree" ON "public"."support_tickets"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:updated_at:desc_btree" ON "public"."support_tickets"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "support_tickets:user_id:asc_btree" ON "public"."support_tickets"("user_id" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:user_id:desc_btree" ON "public"."support_tickets"("user_id" DESC);

-- CreateIndex
CREATE INDEX "support_tickets:creator_id:asc_btree" ON "public"."support_tickets"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:creator_id:desc_btree" ON "public"."support_tickets"("creator_id" DESC);

-- CreateIndex
CREATE INDEX "support_tickets:title:asc_btree" ON "public"."support_tickets"("title" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:title:desc_btree" ON "public"."support_tickets"("title" DESC);

-- CreateIndex
CREATE INDEX "support_tickets:title:gin" ON "public"."support_tickets" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "support_tickets:status:asc_btree" ON "public"."support_tickets"("status" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:status:desc_btree" ON "public"."support_tickets"("status" DESC);

-- CreateIndex
CREATE INDEX "support_tickets:priority:asc_btree" ON "public"."support_tickets"("priority" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:priority:desc_btree" ON "public"."support_tickets"("priority" DESC);

-- AddForeignKey
ALTER TABLE "public"."support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "public"."support_tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets" ADD CONSTRAINT "support_tickets_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets" ADD CONSTRAINT "support_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
