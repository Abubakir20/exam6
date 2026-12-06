import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth } from "@nestjs/swagger";
import { RoleService } from "./role.service";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { AssignPermissionDto } from "./dto/assign-permission.dto";
import { Requires } from "../../core/decorator/requires.decorator";

@ApiBearerAuth()
@Controller('role')
export class RoleController {
    constructor(private readonly roleService: RoleService) {}

    @Post('create')
    @Requires('role:create')
    create(@Body() dto: CreateRoleDto) {
        return this.roleService.create(dto);
    }

    @Get('all')
    @Requires('role:get-all')
    getAll(){
        return this.roleService.getAll();
    }

    @Get(':id')
    @Requires('role:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.roleService.getById(id);
    }

    @Patch(':id')
    @Requires('role:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
        return this.roleService.update(id, dto);
    }

    @Delete(':id')
    @Requires('role:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.roleService.delete(id)
    }

    @Post(':id/permissions')
    @Requires('role:assign-permission')
    assignPermission(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignPermissionDto) {
        return this.roleService.assignPermission(id, dto);
    }

    @Delete(':id/permissions/:permissionId')
    @Requires('role:remove-permission')
    removePermission(
        @Param('id', ParseIntPipe) id: number,
        @Param('permissionId', ParseIntPipe) permissionId: number,
    ) {
        return this.roleService.removePermission(id, permissionId);
    }
}
