import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { WordListCategoryService } from "./word-list-category.service";
import { CreateWordListCategoryDto } from "./dto/create-word-list-category.dto";
import { UpdateWordListCategoryDto } from "./dto/update-word-list-category.dto";
import { Requires } from "../../core/decorator/requires.decorator";
import { UserId } from "../../core/decorator/currrent-user.decorator";

@ApiBearerAuth()
@Controller('word-list-category')
export class WordListCategoryController {
    constructor(private readonly categoryService: WordListCategoryService) {}

    @Post('create')
    @Requires('word-list-category:create')
    create(@UserId() userId: number, @Body() dto: CreateWordListCategoryDto) {
        return this.categoryService.create(userId, dto);
    }

    @Get('all')
    @Requires('word-list-category:get-all')
    @ApiQuery({ name: 'dictionary_id', required: false, type: Number })
    getAll(
        @UserId() userId: number,
        @Query('dictionary_id', new ParseIntPipe({ optional: true })) dictionary_id?: number,
    ) {
        return this.categoryService.getAll(userId, dictionary_id);
    }

    @Get(':id')
    @Requires('word-list-category:get')
    getById(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.categoryService.getById(userId, id);
    }

    @Patch(':id')
    @Requires('word-list-category:update')
    update(
        @UserId() userId: number,
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateWordListCategoryDto,
    ) {
        return this.categoryService.update(userId, id, dto);
    }

    @Delete(':id')
    @Requires('word-list-category:delete')
    delete(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.categoryService.delete(userId, id);
    }
}
