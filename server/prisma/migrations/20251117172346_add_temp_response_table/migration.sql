-- CreateTable
CREATE TABLE "TempResponseData" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "redirectParam" TEXT NOT NULL,
    "user_question_response_data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TempResponseData_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TempResponseData_email_key" ON "TempResponseData"("email");

-- CreateIndex
CREATE INDEX "TempResponseData_created_at_idx" ON "TempResponseData"("created_at");
