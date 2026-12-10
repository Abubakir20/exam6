import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { RequiresKey } from '../decorator/requires.decorator';
import { ACCESS_COOKIE } from '../helper/auth-cookie';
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

    const token = this.getToken(request);

    if (token) {
      try {
        request['user'] = await Token.verifyToken(token);
        return true;
      } catch (error) {
        if (requiredPermissions.length) {
          throw error;
        }
        return true;
      }
    }

    if (requiredPermissions.length) {
      throw new UnauthorizedException('You are not signed in');
    }
    return true;
  }

  private getToken(request: Request): string | undefined {
    const cookie = request.cookies?.[ACCESS_COOKIE];
    if (cookie) {
      return cookie;
    }
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
