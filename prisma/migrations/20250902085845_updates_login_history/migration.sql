/*
  Warnings:

  - You are about to drop the column `user_id` on the `Login_history` table. All the data in the column will be lost.
  - Added the required column `user_name` to the `Login_history` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Login_history" DROP CONSTRAINT "Login_history_user_id_fkey";

-- AlterTable
ALTER TABLE "public"."Login_history" DROP COLUMN "user_id",
ADD COLUMN     "user_name" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Login_history" ADD CONSTRAINT "Login_history_user_name_fkey" FOREIGN KEY ("user_name") REFERENCES "public"."User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;
