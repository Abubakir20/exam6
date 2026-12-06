import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { PronunciationService } from "./pronunciation.service";
import { CreatePronunciationDto } from "./dto/create-pronunciation.dto";
import { UpdatePronunciationDto } from "./dto/update-pronunciation.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('pronunciation')
export class PronunciationController {
    constructor(private readonly pronunciationService: PronunciationService) {}

    @Post('create')
    @Requires('pronunciation:create')
    create(@Body() dto: CreatePronunciationDto) {
        return this.pronunciationService.create(dto);
    }

    @Get('all')
    @Requires('pronunciation:get-all')
    @ApiQuery({ name: 'word_id', required: false, type: Number })
    @ApiQuery({ name: 'category_id', required: false, type: Number })
    getAll(
        @Query('word_id', new ParseIntPipe({ optional: true })) word_id?: number,
        @Query('category_id', new ParseIntPipe({ optional: true })) category_id?: number,
    ) {
        return this.pronunciationService.getAll(word_id, category_id);
    }

    @Get(':id')
    @Requires('pronunciation:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.pronunciationService.getById(id);
    }

    @Patch(':id')
    @Requires('pronunciation:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePronunciationDto) {
        return this.pronunciationService.update(id, dto);
    }

    @Delete(':id')
    @Requires('pronunciation:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.pronunciationService.delete(id);
    }
}
