-- CreateTable
CREATE TABLE "Order" (
    "id" SERIAL NOT NULL,
    "stripe_order_id" TEXT NOT NULL,
    "amount_paid" INTEGER NOT NULL,
    "plans_purchased_in_order" INTEGER NOT NULL,
    "package_type" "PurchaserType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_stripe_order_id_key" ON "Order"("stripe_order_id");

-- CreateIndex
CREATE INDEX "Order_user_id_idx" ON "Order"("user_id");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
