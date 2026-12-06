-- CreateTable
CREATE TABLE "Properties" (
    "id" SERIAL NOT NULL,
    "category_id" INTEGER NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Properties_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Properties" ADD CONSTRAINT "Properties_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Property_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
