import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { successRes } from '../../core/helper/success-response';

@Injectable()
export class RoleService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreateRoleDto) {
    const { title, description } = dto;

    const existRole = await this.db.roles.findFirst({ where: { title } });
    if (existRole) {
      throw new ConflictException('Role with this title already exists');
    }

    return successRes(await this.db.roles.create({
      data: {
        title,
        description,
      },
    }), 201);
  }

  async getAll() {
    return successRes(await this.db.roles.findMany());
  }

  async getById(id: number) {
    const role = await this.db.roles.findFirst({ where: { id } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return successRes(role);
  }

  async update(id: number, dto: UpdateRoleDto) {
    const { title, description } = dto;
    await this.getById(id);

    if (title) {
      const existRole = await this.db.roles.findFirst({
        where: {
          title,
          id: {
            not: id
          },
        },
      });

      if (existRole) {
        throw new ConflictException('Role with this title already exists');
      }
    }
    return successRes(await this.db.roles.update({
      where: { id },
      data: {
        title,
        description,
      },
    }));
  }

  async delete(id: number) {
    const role = await this.db.roles.findFirst({ where: {id}});
    if (!role) {
        throw new NotFoundException('Role not found');
    }
    await this.db.roles.delete({where: {id}})

    return successRes({ message: "Role deleted successfully"}, 204)
  }
}
