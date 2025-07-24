/*
  Warnings:

  - A unique constraint covering the columns `[plan_id]` on the table `UserResponse` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "UserResponse_plan_id_key" ON "UserResponse"("plan_id");
