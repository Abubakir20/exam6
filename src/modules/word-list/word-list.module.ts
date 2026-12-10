import { Module } from "@nestjs/common";
import { WordListController } from "./word-list.controller";
import { WordListService } from "./word-list.service";

@Module({
    controllers: [WordListController],
    providers: [WordListService],
})
export class WordListModule {}
