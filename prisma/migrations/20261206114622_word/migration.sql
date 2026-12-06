-- CreateTable
CREATE TABLE "Words" (
    "id" SERIAL NOT NULL,
    "dictionary_id" INTEGER NOT NULL,
    "part_of_speech_id" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "normalized_value" TEXT NOT NULL,

    CONSTRAINT "Words_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Words_dictionary_id_normalized_value_idx" ON "Words"("dictionary_id", "normalized_value");

-- AddForeignKey
ALTER TABLE "Words" ADD CONSTRAINT "Words_dictionary_id_fkey" FOREIGN KEY ("dictionary_id") REFERENCES "Dictionaries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Words" ADD CONSTRAINT "Words_part_of_speech_id_fkey" FOREIGN KEY ("part_of_speech_id") REFERENCES "Part_of_speech"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
