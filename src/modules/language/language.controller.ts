import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { LanguageService } from "./language.service";
import { CreateLanguageDto } from "./dto/create-language.dto";
import { UpdateLanguageDto } from "./dto/update-language.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('language')
export class LanguageController {
    constructor(private readonly languageService: LanguageService) {}

    @Post('create')
    @Requires('language:create')
    create(@Body() dto: CreateLanguageDto) {
        return this.languageService.create(dto);
    }

    @Get('all')
    @Requires('language:get-all')
    getAll() {
        return this.languageService.getAll();
    }

    @Get(':id')
    @Requires('language:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.languageService.getById(id);
    }

    @Patch(':id')
    @Requires('language:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLanguageDto) {
        return this.languageService.update(id, dto);
    }

    @Delete(':id')
    @Requires('language:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.languageService.delete(id);
    }
}
