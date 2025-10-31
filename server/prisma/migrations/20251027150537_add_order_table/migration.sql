/*
  Warnings:

  - Added the required column `used_coupon` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "used_coupon" BOOLEAN NOT NULL;
