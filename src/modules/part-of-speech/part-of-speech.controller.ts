import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { PartOfSpeechService } from "./part-of-speech.service";
import { CreatePartOfSpeechDto } from "./dto/create-part-of-speech.dto";
import { UpdatePartOfSpeechDto } from "./dto/update-part-of-speech.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('part-of-speech')
export class PartOfSpeechController {
    constructor(private readonly partOfSpeechService: PartOfSpeechService) {}

    @Post('create')
    @Requires('part-of-speech:create')
    create(@Body() dto: CreatePartOfSpeechDto) {
        return this.partOfSpeechService.create(dto);
    }

    @Get('all')
    @Requires('part-of-speech:get-all')
    @ApiQuery({ name: 'language_id', required: false, type: Number })
    getAll(@Query('language_id', new ParseIntPipe({ optional: true })) language_id?: number) {
        return this.partOfSpeechService.getAll(language_id);
    }

    @Get(':id')
    @Requires('part-of-speech:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.partOfSpeechService.getById(id);
    }

    @Patch(':id')
    @Requires('part-of-speech:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePartOfSpeechDto) {
        return this.partOfSpeechService.update(id, dto);
    }

    @Delete(':id')
    @Requires('part-of-speech:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.partOfSpeechService.delete(id);
    }
}
