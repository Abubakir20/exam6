import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../../generated/prisma/client';
import { env } from '../index';
import { Gender } from '../../core/enum';
import { title } from 'process';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const adapter = new PrismaPg({
      connectionString: env.DB_URI,
    });
    super({
      adapter,
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Database connected');

    const isSuperAdmin = await this.roles.findFirst({
      where: {
        title: 'SUPERADMIN',
      },
    });
    if (!isSuperAdmin) {
      await this.roles.create({
        data: {
          title: 'SUPERADMIN',
          description: "it is SuperAdminn's role!",
        },
      });
      console.log("Super admin's role created");
    }
    const superAdminUser = await this.user.create({
      data: {
        username: 'superadmin',
        first_name: 'Abubakir',
        last_name: 'Botirov',
        phone: env.SUPERADMIN.PHONE,
        gender: Gender.MALE,
        email: env.SUPERADMIN.EMAIL,
        hashedPassword: env.SUPERADMIN.PASSWORD,
        birth_date: env.SUPERADMIN.BIRTHDATE,
      },
    });
    console.log("Super admin's user created");

    const superAdminRole = await this.roles.findFirst({
      where: { title: 'SUPERADMIN' },
    });
    await this.userRoles.create({
      data: {
        user_id: superAdminUser.id,
        role_id: superAdminRole?.id!,
      },
    });
    console.log('SuperAdmin created');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }
}
