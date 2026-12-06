import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { successRes } from '../../core/helper/success-response';
import { RedisService } from '../../config/redis/redis.service';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { permissionsKey } from '../../core/helper/permission-cache';

@Injectable()
export class RoleService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async create(dto: CreateRoleDto) {
    const { title, description } = dto;

    const existRole = await this.db.roles.findFirst({ where: { title } });
    if (existRole) {
      throw new ConflictException('Role with this title already exists');
    }

    return successRes(await this.db.roles.create({
      data: {
        title,
        description,
      },
    }), 201);
  }

  async getAll() {
    return successRes(await this.db.roles.findMany());
  }

  async getById(id: number) {
    const role = await this.db.roles.findFirst({
      where: { id },
      include: {
        rolePermissions: {
          include: { permissions: true },
        },
      },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return successRes(role);
  }

  async update(id: number, dto: UpdateRoleDto) {
    const { title, description } = dto;
    await this.getById(id);

    if (title) {
      const existRole = await this.db.roles.findFirst({
        where: {
          title,
          id: {
            not: id
          },
        },
      });

      if (existRole) {
        throw new ConflictException('Role with this title already exists');
      }
    }
    return successRes(await this.db.roles.update({
      where: { id },
      data: {
        title,
        description,
      },
    }));
  }

  async delete(id: number) {
    const role = await this.db.roles.findFirst({ where: {id}});
    if (!role) {
        throw new NotFoundException('Role not found');
    }

    const isUsed = await this.db.userRoles.findFirst({ where: { role_id: id } });
    if (isUsed) {
      throw new BadRequestException('Role is being used');
    }

    await this.db.$transaction([
      this.db.role_permissions.deleteMany({ where: { role_id: id } }),
      this.db.roles.delete({ where: { id } }),
    ]);

    return successRes({ message: "Role deleted successfully"}, 204)
  }

  async assignPermission(id: number, dto: AssignPermissionDto) {
    const { permissionId } = dto;
    await this.getById(id);

    const permission = await this.db.permissions.findUnique({
      where: { id: permissionId },
    });
    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    const exists = await this.db.role_permissions.findUnique({
      where: {
        role_id_permissions_id: { role_id: id, permissions_id: permissionId },
      },
    });
    if (exists) {
      throw new ConflictException('This permission already assigned to role');
    }

    const rolePermission = await this.db.role_permissions.create({
      data: { role_id: id, permissions_id: permissionId },
    });
    await this.clearCache(id);

    return successRes(rolePermission, 201);
  }

  async removePermission(id: number, permissionId: number) {
    const rolePermission = await this.db.role_permissions.findUnique({
      where: {
        role_id_permissions_id: { role_id: id, permissions_id: permissionId },
      },
    });
    if (!rolePermission) {
      throw new NotFoundException('This permission is not assigned to role');
    }

    await this.db.role_permissions.delete({
      where: {
        role_id_permissions_id: { role_id: id, permissions_id: permissionId },
      },
    });
    await this.clearCache(id);

    return successRes({ message: 'Permission removed from role' });
  }

  private async clearCache(roleId: number) {
    const users = await this.db.userRoles.findMany({
      where: { role_id: roleId },
    });
    if (users.length) {
      await this.redis.client.del(
        ...users.map((user) => permissionsKey(user.user_id)),
      );
    }
  }
}
