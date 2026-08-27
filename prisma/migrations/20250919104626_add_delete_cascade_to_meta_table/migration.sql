-- DropForeignKey
ALTER TABLE "public"."challenge_meta" DROP CONSTRAINT "challenge_meta_chain_id_fkey";

-- AddForeignKey
ALTER TABLE "public"."challenge_meta" ADD CONSTRAINT "challenge_meta_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "public"."challenge_chains"("id") ON DELETE CASCADE ON UPDATE CASCADE;
