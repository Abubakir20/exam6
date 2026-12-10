import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { WordListService } from "./word-list.service";
import { CreateWordListDto } from "./dto/create-word-list.dto";
import { UpdateWordListDto } from "./dto/update-word-list.dto";
import { Requires } from "../../core/decorator/requires.decorator";
import { UserId } from "../../core/decorator/currrent-user.decorator";

@ApiBearerAuth()
@Controller('word-list')
export class WordListController {
    constructor(private readonly wordListService: WordListService) {}

    @Post('create')
    @Requires('word-list:create')
    create(@UserId() userId: number, @Body() dto: CreateWordListDto) {
        return this.wordListService.create(userId, dto);
    }

    @Get('all')
    @Requires('word-list:get-all')
    @ApiQuery({ name: 'category_id', required: false, type: Number })
    @ApiQuery({ name: 'word_id', required: false, type: Number, description: 'marks lists which already have this word' })
    getAll(
        @UserId() userId: number,
        @Query('category_id', new ParseIntPipe({ optional: true })) category_id?: number,
        @Query('word_id', new ParseIntPipe({ optional: true })) word_id?: number,
    ) {
        return this.wordListService.getAll(userId, category_id, word_id);
    }

    @Get(':id')
    @Requires('word-list:get')
    getById(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.wordListService.getById(userId, id);
    }

    @Patch(':id')
    @Requires('word-list:update')
    update(
        @UserId() userId: number,
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateWordListDto,
    ) {
        return this.wordListService.update(userId, id, dto);
    }

    @Delete(':id')
    @Requires('word-list:delete')
    delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.wordListService.delete(userId, id);
    }
}
