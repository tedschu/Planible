-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PurchaserType" ADD VALUE 'PACK_3';
ALTER TYPE "PurchaserType" ADD VALUE 'PACK_5';

-- AlterTable
ALTER TABLE "Plan" ALTER COLUMN "is_paid" SET DEFAULT false;
