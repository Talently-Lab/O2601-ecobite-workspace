/*
  Warnings:

  - Added the required column `expires_at` to the `reservations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expires_at` to the `surpluses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `storage_type` to the `surpluses` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "StorageType" AS ENUM ('AMBIENTE', 'CALIENTE', 'REFRIGERADO', 'CONGELADO');

-- AlterTable
ALTER TABLE "reservations" ADD COLUMN     "expires_at" TIMESTAMPTZ(6) NOT NULL;

-- AlterTable
ALTER TABLE "surpluses" ADD COLUMN     "expires_at" TIMESTAMPTZ(6) NOT NULL,
ADD COLUMN     "prepared_at" TIMESTAMPTZ(6),
ADD COLUMN     "storage_type" "StorageType" NOT NULL;

-- CreateIndex
CREATE INDEX "reservations_status_expires_at_idx" ON "reservations"("status", "expires_at");
