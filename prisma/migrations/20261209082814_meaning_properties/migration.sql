-- CreateTable
CREATE TABLE "Meaning_properties" (
    "meaning_id" INTEGER NOT NULL,
    "property_id" INTEGER NOT NULL,

    CONSTRAINT "Meaning_properties_pkey" PRIMARY KEY ("meaning_id","property_id")
);

-- AddForeignKey
ALTER TABLE "Meaning_properties" ADD CONSTRAINT "Meaning_properties_meaning_id_fkey" FOREIGN KEY ("meaning_id") REFERENCES "Meanings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meaning_properties" ADD CONSTRAINT "Meaning_properties_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "Properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
