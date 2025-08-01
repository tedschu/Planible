-- CreateTable
CREATE TABLE "DestinationImageCache" (
    "id" SERIAL NOT NULL,
    "destination_key" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by_user_id" INTEGER NOT NULL,
    "last_used_at" TIMESTAMP(3),
    "used_in_plans_count" INTEGER NOT NULL DEFAULT 0,
    "used_in_plan_ids" INTEGER[] DEFAULT ARRAY[]::INTEGER[],

    CONSTRAINT "DestinationImageCache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DestinationImageCache_destination_key_key" ON "DestinationImageCache"("destination_key");

-- AddForeignKey
ALTER TABLE "DestinationImageCache" ADD CONSTRAINT "DestinationImageCache_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
