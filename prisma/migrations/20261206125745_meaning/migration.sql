-- CreateEnum
CREATE TYPE "CefrLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

-- CreateTable
CREATE TABLE "Meanings" (
    "id" SERIAL NOT NULL,
    "word_id" INTEGER NOT NULL,
    "short_value" TEXT,
    "value" TEXT NOT NULL,
    "normalized_value" TEXT,
    "notes" TEXT,
    "cefr_level" "CefrLevel",
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Meanings_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Meanings" ADD CONSTRAINT "Meanings_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "Words"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
