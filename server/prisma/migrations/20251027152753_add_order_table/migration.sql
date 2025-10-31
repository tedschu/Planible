/*
  Warnings:

  - You are about to drop the column `used_coupon` on the `Order` table. All the data in the column will be lost.
  - Added the required column `discount_amount` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" DROP COLUMN "used_coupon",
ADD COLUMN     "discount_amount" INTEGER NOT NULL;
