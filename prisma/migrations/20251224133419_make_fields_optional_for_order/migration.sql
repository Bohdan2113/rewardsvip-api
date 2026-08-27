-- AlterTable
ALTER TABLE "product-order" ALTER COLUMN "delivery_date_from" DROP NOT NULL,
ALTER COLUMN "delivery_date_to" DROP NOT NULL,
ALTER COLUMN "delivery_method" DROP NOT NULL,
ALTER COLUMN "recipient_address_line_one" DROP NOT NULL,
ALTER COLUMN "recipient_city" DROP NOT NULL,
ALTER COLUMN "recipient_country_code" DROP NOT NULL,
ALTER COLUMN "recipient_postal_code" DROP NOT NULL;
