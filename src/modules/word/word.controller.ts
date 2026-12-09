import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { WordService } from "./word.service";
import { CreateWordDto } from "./dto/create-word.dto";
import { UpdateWordDto } from "./dto/update-word.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('word')
export class WordController {
    constructor(private readonly wordService: WordService) {}

    @Post('create')
    @Requires('word:create')
    create(@Body() dto: CreateWordDto) {
        return this.wordService.create(dto);
    }

    @Get('all')
    @Requires('word:get-all')
    @ApiQuery({ name: 'dictionary_id', required: false, type: Number })
    @ApiQuery({ name: 'part_of_speech_id', required: false, type: Number })
    @ApiQuery({ name: 'search', required: false, type: String })
    getAll(
        @Query('dictionary_id', new ParseIntPipe({ optional: true })) dictionary_id?: number,
        @Query('part_of_speech_id', new ParseIntPipe({ optional: true })) part_of_speech_id?: number,
        @Query('search') search?: string,
    ) {
        return this.wordService.getAll(dictionary_id, part_of_speech_id, search);
    }

    @Get(':id/details')
    @Requires('word:get')
    getDetails(@Param('id', ParseIntPipe) id: number) {
        return this.wordService.getDetails(id);
    }

    @Get(':id')
    @Requires('word:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.wordService.getById(id);
    }

    @Patch(':id')
    @Requires('word:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateWordDto) {
        return this.wordService.update(id, dto);
    }

    @Delete(':id')
    @Requires('word:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.wordService.delete(id);
    }
}
