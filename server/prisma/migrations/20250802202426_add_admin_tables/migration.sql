-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'MODERATOR');

-- CreateEnum
CREATE TYPE "RevisionType" AS ENUM ('INACCURATE_RESTAURANT', 'INACCURATE_HOTEL', 'INACCURATE_ACTIVITY', 'ITINERARY_ADJUSTMENT', 'ADDITIONAL_RESTAURANT', 'ADDITIONAL_HOTEL', 'ADDITIONAL_ACTIVITY', 'SCHEDULE_CHANGE', 'OTHER');

-- CreateEnum
CREATE TYPE "RevisionInitiatedBy" AS ENUM ('ADMIN_PROACTIVE', 'USER_FEEDBACK');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" SERIAL NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'ADMIN',
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminPlanRevisions" (
    "id" SERIAL NOT NULL,
    "plan_id" INTEGER NOT NULL,
    "admin_id" INTEGER NOT NULL,
    "updated_date" TIMESTAMP(3),
    "revision_type" "RevisionType" NOT NULL,
    "changes_made" TEXT NOT NULL,
    "revision_initiated_by" "RevisionInitiatedBy" NOT NULL,

    CONSTRAINT "AdminPlanRevisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- AddForeignKey
ALTER TABLE "AdminPlanRevisions" ADD CONSTRAINT "AdminPlanRevisions_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminPlanRevisions" ADD CONSTRAINT "AdminPlanRevisions_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "AdminUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
