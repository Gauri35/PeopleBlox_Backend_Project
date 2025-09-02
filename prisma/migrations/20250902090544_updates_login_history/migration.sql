/*
  Warnings:

  - Changed the type of `timestamp` on the `Login_history` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "public"."Login_history" DROP COLUMN "timestamp",
ADD COLUMN     "timestamp" BIGINT NOT NULL;
