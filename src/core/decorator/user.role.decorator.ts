import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

export const UserRole = createParamDecorator(
  (_key: string | undefined, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const role = req.user?.role;
    if (!role) {
      throw new UnauthorizedException('Foydalanuvchi topilmadi');
    }
    return String(role);
  },
);
