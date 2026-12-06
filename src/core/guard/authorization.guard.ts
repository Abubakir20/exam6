import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RequiresKey } from '../decorator/requires.decorator';
import { PrismaService } from '../../config/database/prisma.service';
import { RedisService } from '../../config/redis/redis.service';
import {
  getUserPermissions,
  PERMISSIONS_TTL,
  permissionsKey,
} from '../helper/permission-cache';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndMerge<string[]>(
      RequiresKey,
      [context.getHandler(), context.getClass()],
    );
    if (requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    if (!request.user) {
      return false;
    }

    const key = permissionsKey(request.user.id);
    let permissions: Set<string>;

    const cached = await this.redis.client.get(key);
    if (cached) {
      permissions = new Set(JSON.parse(cached));
    } else {
      permissions = await getUserPermissions(this.db, request.user.id);
      await this.redis.client.set(
        key,
        JSON.stringify([...permissions]),
        'EX',
        PERMISSIONS_TTL,
      );
    }

    for (const requirement of requiredPermissions) {
      if (!permissions.has(requirement)) {
        return false;
      }
    }

    return true;
  }
}
