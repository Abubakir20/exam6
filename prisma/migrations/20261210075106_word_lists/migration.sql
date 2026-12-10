-- CreateTable
CREATE TABLE "Word_list_categories" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "dictionary_id" INTEGER NOT NULL,
    "parent_id" INTEGER,
    "title" VARCHAR(128) NOT NULL,
    "description" TEXT,
    "list_count" INTEGER NOT NULL DEFAULT 0,
    "word_count" INTEGER NOT NULL DEFAULT 0,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Word_list_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Word_lists" (
    "id" SERIAL NOT NULL,
    "category_id" INTEGER NOT NULL,
    "title" VARCHAR(128) NOT NULL,
    "description" TEXT,
    "word_count" INTEGER NOT NULL DEFAULT 0,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Word_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Word_list_items" (
    "word_list_id" INTEGER NOT NULL,
    "word_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Word_list_items_pkey" PRIMARY KEY ("word_list_id","word_id")
);

-- CreateIndex
CREATE INDEX "Word_list_categories_user_id_dictionary_id_idx" ON "Word_list_categories"("user_id", "dictionary_id");

-- AddForeignKey
ALTER TABLE "Word_list_categories" ADD CONSTRAINT "Word_list_categories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Word_list_categories" ADD CONSTRAINT "Word_list_categories_dictionary_id_fkey" FOREIGN KEY ("dictionary_id") REFERENCES "Dictionaries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Word_list_categories" ADD CONSTRAINT "Word_list_categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "Word_list_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Word_lists" ADD CONSTRAINT "Word_lists_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Word_list_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Word_list_items" ADD CONSTRAINT "Word_list_items_word_list_id_fkey" FOREIGN KEY ("word_list_id") REFERENCES "Word_lists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Word_list_items" ADD CONSTRAINT "Word_list_items_word_id_fkey" FOREIGN KEY ("word_id") REFERENCES "Words"("id") ON DELETE CASCADE ON UPDATE CASCADE;
