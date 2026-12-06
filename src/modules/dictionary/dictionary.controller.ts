import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { DictionaryService } from "./dictionary.service";
import { CreateDictionaryDto } from "./dto/create-dictionary.dto";
import { UpdateDictionaryDto } from "./dto/update-dictionary.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('dictionary')
export class DictionaryController {
    constructor(private readonly dictionaryService: DictionaryService) {}

    @Post('create')
    @Requires('dictionary:create')
    create(@Body() dto: CreateDictionaryDto) {
        return this.dictionaryService.create(dto);
    }

    @Get('all')
    @Requires('dictionary:get-all')
    @ApiQuery({ name: 'source_language_id', required: false, type: Number })
    @ApiQuery({ name: 'target_language_id', required: false, type: Number })
    getAll(
        @Query('source_language_id', new ParseIntPipe({ optional: true })) source_language_id?: number,
        @Query('target_language_id', new ParseIntPipe({ optional: true })) target_language_id?: number,
    ) {
        return this.dictionaryService.getAll(source_language_id, target_language_id);
    }

    @Get(':id')
    @Requires('dictionary:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.dictionaryService.getById(id);
    }

    @Patch(':id')
    @Requires('dictionary:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDictionaryDto) {
        return this.dictionaryService.update(id, dto);
    }

    @Delete(':id')
    @Requires('dictionary:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.dictionaryService.delete(id);
    }
}
