-- AlterTable
ALTER TABLE "creators_settings" RENAME CONSTRAINT "users_settings_pkey" TO "creators_settings_pkey";

-- RenameForeignKey
ALTER TABLE "creators_settings" RENAME CONSTRAINT "users_settings_user_id_fkey" TO "creators_settings_user_id_fkey";

-- RenameIndex
ALTER INDEX "users_settings:site_description:gin" RENAME TO "creators_settings:site_description:gin";

-- RenameIndex
ALTER INDEX "users_settings:site_title:gin" RENAME TO "creators_settings:site_title:gin";
