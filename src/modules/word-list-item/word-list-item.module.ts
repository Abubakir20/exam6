import { Module } from "@nestjs/common";
import { WordListItemController } from "./word-list-item.controller";
import { WordListItemService } from "./word-list-item.service";

@Module({
    controllers: [WordListItemController],
    providers: [WordListItemService],
})
export class WordListItemModule {}
