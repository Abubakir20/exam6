import { Module } from '@nestjs/common';
import PrismaModule from './config/database/prisma.module';
import { RoleModule } from './modules/role/role.module';

@Module({
  imports: [PrismaModule, RoleModule],
})
export class AppModule {}
