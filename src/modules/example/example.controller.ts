import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { ExampleService } from "./example.service";
import { CreateExampleDto } from "./dto/create-example.dto";
import { UpdateExampleDto } from "./dto/update-example.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('example')
export class ExampleController {
    constructor(private readonly exampleService: ExampleService) {}

    @Post('create')
    @Requires('example:create')
    create(@Body() dto: CreateExampleDto) {
        return this.exampleService.create(dto);
    }

    @Get('all')
    @Requires('example:get-all')
    @ApiQuery({ name: 'meaning_id', required: false, type: Number })
    getAll(@Query('meaning_id', new ParseIntPipe({ optional: true })) meaning_id?: number) {
        return this.exampleService.getAll(meaning_id)
    }

    @Get(':id')
    @Requires('example:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.exampleService.getById(id);
    }

    @Patch(':id')
    @Requires('example:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateExampleDto) {
        return this.exampleService.update(id, dto);
    }

    @Delete(':id')
    @Requires('example:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.exampleService.delete(id);
    }
}
