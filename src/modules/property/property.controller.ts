import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { PropertyService } from "./property.service";
import { CreatePropertyDto } from "./dto/create-property.dto";
import { UpdatePropertyDto } from "./dto/update-property.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('property')
export class PropertyController {
    constructor(private readonly propertyService: PropertyService) {}

    @Post('create')
    @Requires('property:create')
    create(@Body() dto: CreatePropertyDto) {
        return this.propertyService.create(dto);
    }

    @Get('all')
    @Requires('property:get-all')
    @ApiQuery({ name: 'category_id', required: false, type: Number })
    getAll(@Query('category_id', new ParseIntPipe({ optional: true })) category_id?: number) {
        return this.propertyService.getAll(category_id);
    }

    @Get(':id')
    @Requires('property:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.propertyService.getById(id);
    }

    @Patch(':id')
    @Requires('property:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePropertyDto) {
        return this.propertyService.update(id, dto);
    }

    @Delete(':id')
    @Requires('property:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.propertyService.delete(id);
    }
}
