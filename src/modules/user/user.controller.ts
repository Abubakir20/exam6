import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { AssignRoleDto } from './dto/assign-role.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Requires } from '../../core/decorator/requires.decorator';
import { UserId } from '../../core/decorator/currrent-user.decorator';

@ApiBearerAuth()
@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Post('create')
    @Requires('user:create')
    create(@Body() dto: CreateUserDto) {
        return this.userService.create(dto);
    }

    @Get('all')
    @Requires('user:get-all')
    getAll() {
        return this.userService.getAll();
    }

    @Get('me')
    me(@UserId() userId: number) {
        return this.userService.me(userId);
    }

    @Get(':id')
    @Requires('user:get')
    getById(@Param('id', ParseIntPipe) id: number) {
        return this.userService.getById(id);
    }

    @Patch(':id')
    @Requires('user:update')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
        return this.userService.update(id, dto);
    }

    @Delete(':id')
    @Requires('user:delete')
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.userService.delete(id);
    }

    @Post(':id/roles')
    @Requires('user:assign-role')
    assignRole(@Param('id', ParseIntPipe) id: number, @Body() dto: AssignRoleDto) {
        return this.userService.assignRole(id, dto);
    }

    @Delete(':id/roles/:roleId')
    @Requires('user:remove-role')
    removeRole(
        @Param('id', ParseIntPipe) id: number,
        @Param('roleId', ParseIntPipe) roleId: number,
    ) {
        return this.userService.removeRole(id, roleId);
    }
}
