-- CreateEnum
CREATE TYPE "PurchaserType" AS ENUM ('NONE', 'PAY_PER_PLAN', 'PACK_10', 'PACK_20');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "plans_purchased_total" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "plans_remaining_current" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "purchaser_type" "PurchaserType" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "subscription_expires_at" TIMESTAMP(3);
