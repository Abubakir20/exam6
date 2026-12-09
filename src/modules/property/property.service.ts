import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';

@Injectable()
export class PropertyService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePropertyDto) {
    const { category_id, value, description, position } = dto;

    const category = await this.db.property_categories.findUnique({
      where: { id: category_id },
    });
    if (!category) {
      throw new NotFoundException('Property category not found');
    }

    const exist = await this.db.properties.findFirst({
      where: { category_id, value },
    });
    if (exist) {
      throw new ConflictException(
        'Property with this value already exists in this category',
      );
    }

    return successRes(
      await this.db.properties.create({
        data: { category_id, value, description, position },
      }),
      201,
    );
  }

  async getAll(category_id?: number) {
    return successRes(
      await this.db.properties.findMany({
        where: category_id ? { category_id } : {},
        orderBy: [{ category_id: 'asc' }, { position: 'asc' }],
      }),
    );
  }

  async getById(id: number) {
    const property = await this.db.properties.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!property) {
      throw new NotFoundException('Property not found');
    }
    return successRes(property);
  }

  async update(id: number, dto: UpdatePropertyDto) {
    const { category_id, value, description, position } = dto;

    const property = await this.db.properties.findUnique({ where: { id } });
    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (category_id) {
      const category = await this.db.property_categories.findUnique({
        where: { id: category_id },
      });
      if (!category) {
        throw new NotFoundException('Property category not found');
      }
    }

    if (value || category_id) {
      const exist = await this.db.properties.findFirst({
        where: {
          category_id: category_id ?? property.category_id,
          value: value ?? property.value,
          id: { not: id },
        },
      });
      if (exist) {
        throw new ConflictException(
          'Property with this value already exists in this category',
        );
      }
    }

    return successRes(
      await this.db.properties.update({
        where: { id },
        data: { category_id, value, description, position },
      }),
    );
  }

  async delete(id: number) {
    await this.getById(id);

    const used = await this.db.meaning_properties.count({
      where: { property_id: id },
    });
    if (used) {
      throw new BadRequestException('Property is being used');
    }

    await this.db.properties.delete({ where: { id } });

    return successRes({ message: 'Property deleted successfully' }, 204);
  }
}
