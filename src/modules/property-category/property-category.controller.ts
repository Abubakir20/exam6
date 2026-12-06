import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { PropertyCategoryService } from "./property-category.service";
import { CreatePropertyCategoryDto } from "./dto/create-property-category.dto";
import { UpdatePropertyCategoryDto } from "./dto/update-property-category.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('property-category')
export class PropertyCategoryController {
    constructor(private readonly propertyCategoryService: PropertyCategoryService) {}

    @Post('create')
    @Requires('property-category:create')
    create(@Body() dto: CreatePropertyCategoryDto) {
        return this.propertyCategoryService.create(dto);
    }

    @Get('all')
    @Requires('property-category:get-all')
    @ApiQuery({ name: 'language_id', required: false, type: Number })
    getAll(@Query('language_id', new ParseIntPipe({ optional: true })) language_id?: number) {
        return this.propertyCategoryService.getAll(language_id);
    }

    @Get(':id')
    @Requires('property-category:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.propertyCategoryService.getById(id);
    }

    @Patch(':id')
    @Requires('property-category:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePropertyCategoryDto) {
        return this.propertyCategoryService.update(id, dto);
    }

    @Delete(':id')
    @Requires('property-category:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.propertyCategoryService.delete(id);
    }
}
