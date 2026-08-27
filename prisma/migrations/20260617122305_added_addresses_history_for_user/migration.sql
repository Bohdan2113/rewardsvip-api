-- CreateEnum
CREATE TYPE "UserCryptoAddressType" AS ENUM ('USDT_ERC20', 'USDT_TRC20');

-- CreateTable
CREATE TABLE "users_crypto_addresses" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" UUID NOT NULL,
    "type" "UserCryptoAddressType" NOT NULL,
    "address" TEXT NOT NULL,

    CONSTRAINT "users_crypto_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "users_crypto_addresses:user_id:btree" ON "users_crypto_addresses"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_crypto_addresses_user_id_address_key" ON "users_crypto_addresses"("user_id", "address");

-- AddForeignKey
ALTER TABLE "users_crypto_addresses" ADD CONSTRAINT "users_crypto_addresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Migrate existing wallet addresses from users table to users_crypto_addresses table
INSERT INTO "users_crypto_addresses" ("id", "created_at", "updated_at", "user_id", "type", "address")
SELECT
    gen_random_uuid(),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    "id",
    'USDT_ERC20'::"UserCryptoAddressType",
    "wallet_usdt_erc_20"
FROM "users"
WHERE "wallet_usdt_erc_20" IS NOT NULL;

INSERT INTO "users_crypto_addresses" ("id", "created_at", "updated_at", "user_id", "type", "address")
SELECT
    gen_random_uuid(),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    "id",
    'USDT_TRC20'::"UserCryptoAddressType",
    "wallet_usdt_trc_20"
FROM "users"
WHERE "wallet_usdt_trc_20" IS NOT NULL;
