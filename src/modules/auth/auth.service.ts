import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { RedisService } from '../../config/redis/redis.service';
import { SignInDto } from './dto/sign-in.dto';
import { Crypt } from '../../infrastructure/lib/Crypt';
import { Token } from '../../infrastructure/lib/Token';
import { successRes } from '../../core/helper/success-response';
import {
  getUserPermissions,
  PERMISSIONS_TTL,
  permissionsKey,
} from '../../core/helper/permission-cache';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async signIn(dto: SignInDto) {
    const { login, password } = dto;
    const user = await this.db.user.findFirst({
      where: {
        OR: [{ username: login }, { email: login }],
      },
    });

    const isMatchPass = await Crypt.compare(
      password,
      user ? user.hashedPassword : '',
    );
    if (!user || !isMatchPass) {
      throw new UnauthorizedException('Wrong login or password');
    }

    const accessToken = await Token.getAccessToken({ id: user.id });

    const permissions = await getUserPermissions(this.db, user.id);
    await this.redis.client.set(
      permissionsKey(user.id),
      JSON.stringify([...permissions]),
      'EX',
      PERMISSIONS_TTL,
    );

    return successRes({ accessToken, permissions: [...permissions] });
  }
}
