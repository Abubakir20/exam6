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
import { Crypt } from '../../infrastructure/lib/Crypt';
import { permissions } from './permissions';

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

    let superAdminRole = await this.roles.findFirst({
      where: {
        title: 'SUPERADMIN',
      },
    });
    if (!superAdminRole) {
      superAdminRole = await this.roles.create({
        data: {
          title: 'SUPERADMIN',
          description: "it is SuperAdminn's role!",
        },
      });
      console.log("Super admin's role created");
    }

    const isSuperAdmin = await this.userRoles.findFirst({
      where: {
        roles: { title: 'SUPERADMIN' },
      },
    });
    if (!isSuperAdmin) {
      await this.user.create({
        data: {
          username: 'superadmin',
          first_name: 'Abubakir',
          last_name: 'Botirov',
          phone: env.SUPERADMIN.PHONE,
          gender: Gender.MALE,
          email: env.SUPERADMIN.EMAIL,
          hashedPassword: await Crypt.hash(env.SUPERADMIN.PASSWORD),
          birth_date: env.SUPERADMIN.BIRTHDATE,
          userRoles: {
            create: { role_id: superAdminRole.id },
          },
        },
      });
      console.log('SuperAdmin created');
    }

    const existPermissions = await this.permissions.findMany();
    const newPermissions = permissions.filter(
      (p) =>
        !existPermissions.some(
          (e) => e.resource === p.resource && e.action === p.action,
        ),
    );
    if (newPermissions.length) {
      await this.permissions.createMany({ data: newPermissions });
      console.log(`${newPermissions.length} permissions created`);
    }

    const allPermissions = await this.permissions.findMany();
    await this.role_permissions.createMany({
      data: allPermissions.map((permission) => ({
        role_id: superAdminRole.id,
        permissions_id: permission.id,
      })),
      skipDuplicates: true,
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }
}
