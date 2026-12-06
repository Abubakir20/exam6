import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { RedisService } from '../../config/redis/redis.service';
import { successRes } from '../../core/helper/success-response';
import {
  getUserPermissions,
  permissionsKey,
} from '../../core/helper/permission-cache';
import { AssignRoleDto } from './dto/assign-role.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Crypt } from '../../infrastructure/lib/Crypt';

@Injectable()
export class UserService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async create(dto: CreateUserDto) {
    const { password, ...data } = dto;

    const existUsername = await this.db.user.findUnique({
      where: { username: data.username },
    });
    if (existUsername) {
      throw new ConflictException('User with this username already exists');
    }

    const existEmail = await this.db.user.findUnique({
      where: { email: data.email },
    });
    if (existEmail) {
      throw new ConflictException('User with this email already exists');
    }

    const user = await this.db.user.create({
      data: { ...data, hashedPassword: await Crypt.hash(password) },
      omit: { hashedPassword: true },
    });

    return successRes(user, 201);
  }

  async getAll() {
    const users = await this.db.user.findMany({
      omit: { hashedPassword: true },
      include: {
        userRoles: {
          include: { roles: true },
        },
      },
      orderBy: { id: 'asc' },
    });
    return successRes(users);
  }

  async getById(id: number) {
    const user = await this.db.user.findUnique({
      where: { id },
      omit: { hashedPassword: true },
      include: {
        userRoles: {
          include: { roles: true },
        },
      },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return successRes(user);
  }

  async me(id: number) {
    const user = await this.db.user.findUnique({
      where: { id },
      omit: { hashedPassword: true },
      include: {
        userRoles: {
          include: { roles: true },
        },
      },
    });
    if (!user){
      throw new NotFoundException('User not found');
    }
    const permissions = await getUserPermissions(this.db, id);
    return successRes({ ...user, permissions: [...permissions] });
  }

  async update(id: number, dto: UpdateUserDto) {
    const { password, ...data } = dto;
    await this.getById(id);

    if (data.username) {
      const existUsername = await this.db.user.findFirst({
        where: { username: data.username, id: { not: id } },
      });
      if (existUsername) {
        throw new ConflictException('User with this username already exists');
      }
    }

    if (data.email) {
      const existEmail = await this.db.user.findFirst({
        where: { email: data.email, id: { not: id } },
      });
      if (existEmail) {
        throw new ConflictException('User with this email already exists');
      }
    }

    const user = await this.db.user.update({
      where: { id },
      data: {
        ...data,
        ...(password && { hashedPassword: await Crypt.hash(password) }),
      },
      omit: { hashedPassword: true },
    });
    return successRes(user);
  }

  async delete(id: number) {
    const user = await this.db.user.findUnique({
      where: { id },
      include: {
        userRoles: {
          include: { roles: true },
        },
      },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const isSuperAdmin = user.userRoles.some(
      (userRole) => userRole.roles.title === 'SUPERADMIN',
    );
    if (isSuperAdmin) {
      throw new BadRequestException('Superadmin can not be deleted');
    }

    await this.db.$transaction([
      this.db.user_permissions.deleteMany({ where: { user_id: id } }),
      this.db.user.delete({ where: { id } }),
    ]);
    await this.redis.client.del(permissionsKey(id));

    return successRes({ message: 'User deleted successfully' }, 204);
  }

  async assignRole(id: number, dto: AssignRoleDto) {
    const { roleId } = dto;
    const user = await this.db.user.findUnique({ where: { id } });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const role = await this.db.roles.findFirst({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const exists = await this.db.userRoles.findUnique({
      where: { user_id_role_id: { user_id: id, role_id: roleId } },
    });
    if (exists) {
      throw new ConflictException('User already has this role');
    }

    const userRole = await this.db.userRoles.create({
      data: { user_id: id, role_id: roleId },
    });
    await this.redis.client.del(permissionsKey(id));

    return successRes(userRole, 201);
  }

  async removeRole(id: number, roleId: number) {
    const userRole = await this.db.userRoles.findUnique({
      where: { user_id_role_id: { user_id: id, role_id: roleId } },
    });
    if (!userRole) {
      throw new NotFoundException('User does not have this role');
    }

    await this.db.userRoles.delete({
      where: { user_id_role_id: { user_id: id, role_id: roleId } },
    });
    await this.redis.client.del(permissionsKey(id));

    return successRes({ message: 'Role removed from user' });
  }
}
