import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { WordListItemService } from "./word-list-item.service";
import { CreateWordListItemDto } from "./dto/create-word-list-item.dto";
import { UpdateWordListItemDto } from "./dto/update-word-list-item.dto";
import { Requires } from "../../core/decorator/requires.decorator";
import { UserId } from "../../core/decorator/currrent-user.decorator";

@ApiBearerAuth()
@Controller('word-list-item')
export class WordListItemController {
    constructor(private readonly itemService: WordListItemService) {}

    @Post('create')
    @Requires('word-list-item:create')
    create(@UserId() userId: number, @Body() dto: CreateWordListItemDto) {
        return this.itemService.create(userId, dto);
    }

    @Get('all')
    @Requires('word-list-item:get-all')
    @ApiQuery({ name: 'word_list_id', required: false, type: Number })
    @ApiQuery({ name: 'word_id', required: false, type: Number })
    getAll(
        @UserId() userId: number,
        @Query('word_list_id', new ParseIntPipe({ optional: true })) word_list_id?: number,
        @Query('word_id', new ParseIntPipe({ optional: true })) word_id?: number,
    ) {
        return this.itemService.getAll(userId, word_list_id, word_id);
    }

    @Patch(':word_list_id/:word_id')
    @Requires('word-list-item:update')
    update(
        @UserId() userId: number,
        @Param('word_list_id', ParseIntPipe) word_list_id: number,
        @Param('word_id', ParseIntPipe) word_id: number,
        @Body() dto: UpdateWordListItemDto,
    ) {
        return this.itemService.update(userId, word_list_id, word_id, dto);
    }

    @Delete(':word_list_id/:word_id')
    @Requires('word-list-item:delete')
    delete(
        @UserId() userId: number,
        @Param('word_list_id', ParseIntPipe) word_list_id: number,
        @Param('word_id', ParseIntPipe) word_id: number,
    ) {
        return this.itemService.delete(userId, word_list_id, word_id);
    }
}
