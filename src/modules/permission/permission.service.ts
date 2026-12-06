import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { RedisService } from '../../config/redis/redis.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { successRes } from '../../core/helper/success-response';
import { UpdatePermissionDto } from './dto/update-permission.sto';

@Injectable()
export class PermissionService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async create(dto: CreatePermissionDto) {
    const { resource, action, description } = dto;

    const existPermission = await this.db.permissions.findFirst({
      where: {
        resource: { equals: resource, mode: 'insensitive' },
        action: { equals: action, mode: 'insensitive' },
      },
    });
    if (existPermission) {
      throw new ConflictException(
        'Permission with this resource and action already exists',
      );
    }

    return successRes(
      await this.db.permissions.create({
        data: { resource, action, description },
      }),
      201,
    );
  }

  async getAll() {
    return successRes(await this.db.permissions.findMany());
  }

  async getById(id: number) {
    const permission = await this.db.permissions.findFirst({ where: { id } });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    return successRes(permission);
  }

  async update(id: number, dto: UpdatePermissionDto) {
    const permission = await this.db.permissions.findUnique({ where: { id } });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    const resource = dto.resource ?? permission.resource;
    const action = dto.action ?? permission.action;

    const existPermission = await this.db.permissions.findFirst({
      where: {
        id: { not: id },
        resource: { equals: resource, mode: 'insensitive' },
        action: { equals: action, mode: 'insensitive' },
      },
    });
    if (existPermission) {
      throw new ConflictException(
        'Permission with this resource and action already exists',
      );
    }

    const updated = await this.db.permissions.update({
      where: { id },
      data: { resource, action, description: dto.description },
    });

    const keys = await this.redis.client.keys('permissions:*');
    if (keys.length) {
      await this.redis.client.del(...keys);
    }

    return successRes(updated);
  }

  async delete(id: number) {
    const permission = await this.db.permissions.findFirst({ where: { id } });

    if (!permission) {
      throw new NotFoundException('Permission not found');
    }

    const isUsed = await this.db.role_permissions.findFirst({
      where: { permissions_id: id },
    });
    if (isUsed) {
      throw new BadRequestException('Permission is being used');
    }

    return successRes(await this.db.permissions.delete({ where: { id } }), 204);
  }
}
