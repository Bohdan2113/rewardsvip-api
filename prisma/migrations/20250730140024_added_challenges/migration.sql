/*
  Warnings:

  - You are about to drop the `challenge_template_providers` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `provider_id` to the `challenge_templates` table without a default value. This is not possible if the table is not empty.

*/

DELETE FROM "challenge_template_providers";
DELETE FROM "user_challenges";
DELETE FROM "store_challenges";
DELETE FROM "challenge_templates";
DELETE FROM "challenge_providers";

-- DropForeignKey
ALTER TABLE "challenge_template_providers" DROP CONSTRAINT "challenge_template_providers_challenge_template_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_template_providers" DROP CONSTRAINT "challenge_template_providers_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "store_challenges" DROP CONSTRAINT "store_challenges_task_template_id_fkey";

-- AlterTable
ALTER TABLE "challenge_providers" ADD COLUMN     "supported_type_of_check" "CheckType"[] DEFAULT ARRAY['MANUAL']::"CheckType"[];

-- AlterTable
ALTER TABLE "challenge_templates" ADD COLUMN     "check_type" "CheckType" NOT NULL DEFAULT 'MANUAL',
ADD COLUMN     "provider_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "store_challenges" ADD COLUMN     "description" TEXT,
ADD COLUMN     "target" TEXT,
ADD COLUMN     "title" TEXT;

-- AlterTable
ALTER TABLE "user_challenges" ADD COLUMN     "proof_image_key" TEXT,
ADD COLUMN     "proof_link" TEXT,
ALTER COLUMN "status" SET DEFAULT 'IN_PROCESS';

-- DropTable
DROP TABLE "challenge_template_providers";

-- CreateIndex
CREATE INDEX "challenge_templates:provider_id:asc_btree" ON "challenge_templates"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_templates:provider_id:desc_btree" ON "challenge_templates"("provider_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_templates:check_type:asc_btree" ON "challenge_templates"("check_type" ASC);

-- CreateIndex
CREATE INDEX "challenge_templates:check_type:desc_btree" ON "challenge_templates"("check_type" DESC);

-- AddForeignKey
ALTER TABLE "challenge_templates" ADD CONSTRAINT "challenge_templates_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "challenge_providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_task_template_id_fkey" FOREIGN KEY ("task_template_id") REFERENCES "challenge_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ReserveForSeeds
ALTER SEQUENCE challenge_providers_id_seq RESTART WITH 100;
ALTER SEQUENCE challenge_templates_id_seq RESTART WITH 100;
