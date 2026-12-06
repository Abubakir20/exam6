import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import PrismaModule from './config/database/prisma.module';
import { RedisModule } from './config/redis/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { PermissionModule } from './modules/permission/permission.module';
import { LanguageModule } from './modules/language/language.module';
import { AuthenticationGuard } from './core/guard/authentication.guard';
import { AuthorizationGuard } from './core/guard/authorization.guard';

@Module({
  imports: [
    PrismaModule,
    RedisModule,
    AuthModule,
    UserModule,
    RoleModule,
    PermissionModule,
    LanguageModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: AuthorizationGuard },
  ],
})
export class AppModule {}
