-- CreateTable
CREATE TABLE "Examples" (
    "id" SERIAL NOT NULL,
    "meaning_id" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "usage" TEXT NOT NULL,

    CONSTRAINT "Examples_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Examples" ADD CONSTRAINT "Examples_meaning_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "Meanings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
