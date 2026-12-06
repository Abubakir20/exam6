import { Body, Controller, Delete, Get, Param, ParseEnumPipe, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { MeaningService } from "./meaning.service";
import { CreateMeaningDto } from "./dto/create-meaning.dto";
import { UpdateMeaningDto } from "./dto/update-meaning.dto";
import { Requires } from "../../core/decorator/requires.decorator";
import { CefrLevel } from "../../core/enum";

@ApiBearerAuth()
@Controller('meaning')
export class MeaningController {
    constructor(private readonly meaningService: MeaningService) {}

    @Post('create')
    @Requires('meaning:create')
    create(@Body() dto: CreateMeaningDto) {
        return this.meaningService.create(dto);
    }

    @Get('all')
    @Requires('meaning:get-all')
    @ApiQuery({ name: 'word_id', required: false, type: Number })
    @ApiQuery({ name: 'cefr_level', required: false, enum: CefrLevel })
    getAll(
        @Query('word_id', new ParseIntPipe({ optional: true })) word_id?: number,
        @Query('cefr_level', new ParseEnumPipe(CefrLevel, { optional: true })) cefr_level?: CefrLevel,
    ) {
        return this.meaningService.getAll(word_id, cefr_level);
    }

    @Get(':id')
    @Requires('meaning:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.meaningService.getById(id);
    }

    @Patch(':id')
    @Requires('meaning:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMeaningDto) {
        return this.meaningService.update(id, dto);
    }

    @Delete(':id')
    @Requires('meaning:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.meaningService.delete(id);
    }
}
