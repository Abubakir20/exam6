import { Module } from "@nestjs/common";
import { WordListCategoryController } from "./word-list-category.controller";
import { WordListCategoryService } from "./word-list-category.service";

@Module({
    controllers: [WordListCategoryController],
    providers: [WordListCategoryService],
})
export class WordListCategoryModule {}
