-- CreateTable
CREATE TABLE "Dictionaries" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "source_language_id" INTEGER NOT NULL,
    "target_language_id" INTEGER NOT NULL,
    "word_count" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Dictionaries_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Dictionaries" ADD CONSTRAINT "Dictionaries_source_language_id_fkey" FOREIGN KEY ("source_language_id") REFERENCES "Languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dictionaries" ADD CONSTRAINT "Dictionaries_target_language_id_fkey" FOREIGN KEY ("target_language_id") REFERENCES "Languages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
