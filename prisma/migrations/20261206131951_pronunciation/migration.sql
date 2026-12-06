-- CreateTable
CREATE TABLE "Pronunciations" (
    "id" SERIAL NOT NULL,
    "word_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "audio" TEXT,

    CONSTRAINT "Pronunciations_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Pronunciations" ADD CONSTRAINT "Pronunciations_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "Words"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pronunciations" ADD CONSTRAINT "Pronunciations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Pronuncation_categoies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
