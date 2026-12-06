import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { RequiresKey } from '../decorator/requires.decorator';
import { Token } from '../../infrastructure/lib/Token';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndMerge<string[]>(
      RequiresKey,
      [context.getHandler(), context.getClass()],
    );

    const request: Request = context.switchToHttp().getRequest();

    if (!request.headers.authorization) {
      if (requiredPermissions.length === 0) {
        return true;
      } else {
        return false;
      }
    }

    const [bearer, token] = request.headers.authorization.split(' ');
    if (!bearer || bearer != 'Bearer' || !token) {
      return false;
    }

    try {
      request['user'] = await Token.verifyToken(token);
      return true;
    } catch (error) {
      return false;
    }
  }
}
