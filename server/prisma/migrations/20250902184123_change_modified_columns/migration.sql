/*
  Warnings:

  - You are about to drop the column `was_modified_first_destination` on the `Plan` table. All the data in the column will be lost.
  - You are about to drop the column `was_modified_second_destination` on the `Plan` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Plan" DROP COLUMN "was_modified_first_destination",
DROP COLUMN "was_modified_second_destination",
ADD COLUMN     "modified_first_destination_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "modified_second_destination_count" INTEGER NOT NULL DEFAULT 0;
