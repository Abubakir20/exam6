import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionService } from './permission.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.sto';
import { Requires } from '../../core/decorator/requires.decorator';

@ApiBearerAuth()
@Controller('permission')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post('create')
  @Requires('permission:create')
  create(@Body() dto: CreatePermissionDto) {
    return this.permissionService.create(dto);
  }

  @Get('all')
  @Requires('permission:get-all')
  getAll() {
    return this.permissionService.getAll();
  }

  @Get(':id')
  @Requires('permission:get')
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.permissionService.getById(id);
  }

  @Patch(':id')
  @Requires('permission:update')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePermissionDto,
  ) {
    return this.permissionService.update(id, dto);
  }

  @Delete(':id')
  @Requires('permission:delete')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.permissionService.delete(id);
  }
}
