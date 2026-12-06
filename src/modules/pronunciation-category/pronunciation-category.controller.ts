import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { PronunciationCategoryService } from "./pronunciation-category.service";
import { CreatePronunciationCategoryDto } from "./dto/create-pronunciation-category.dto";
import { UpdatePronunciationCategoryDto } from "./dto/update-pronunciation-category.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('pronunciation-category')
export class PronunciationCategoryController {
    constructor(private readonly pronunciationCategoryService: PronunciationCategoryService) {}

    @Post('create')
    @Requires('pronunciation-category:create')
    create(@Body() dto: CreatePronunciationCategoryDto) {
        return this.pronunciationCategoryService.create(dto);
    }

    @Get('all')
    @Requires('pronunciation-category:get-all')
    @ApiQuery({ name: 'language_id', required: false, type: Number })
    getAll(@Query('language_id', new ParseIntPipe({ optional: true })) language_id?: number) {
        return this.pronunciationCategoryService.getAll(language_id);
    }

    @Get(':id')
    @Requires('pronunciation-category:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.pronunciationCategoryService.getById(id);
    }

    @Patch(':id')
    @Requires('pronunciation-category:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePronunciationCategoryDto) {
        return this.pronunciationCategoryService.update(id, dto);
    }

    @Delete(':id')
    @Requires('pronunciation-category:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.pronunciationCategoryService.delete(id);
    }
}
