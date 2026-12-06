import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreatePropertyCategoryDto } from './dto/create-property-category.dto';
import { UpdatePropertyCategoryDto } from './dto/update-property-category.dto';

@Injectable()
export class PropertyCategoryService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePropertyCategoryDto) {
    const { language_id, title, description, is_mutually_exclusive, position } =
      dto;

    const language = await this.db.languages.findUnique({
      where: { id: language_id },
    });
    if (!language) {
      throw new NotFoundException('Language not found');
    }

    const exist = await this.db.property_categories.findFirst({
      where: { language_id, title },
    });
    if (exist) {
      throw new ConflictException(
        'Property category with this title already exists in this language',
      );
    }

    return successRes(
      await this.db.property_categories.create({
        data: {
          language_id,
          title,
          description,
          is_mutually_exclusive,
          position,
        },
      }),
      201,
    );
  }

  async getAll(language_id?: number) {
    return successRes(
      await this.db.property_categories.findMany({
        where: language_id ? { language_id } : {},
        orderBy: [{ language_id: 'asc' }, { position: 'asc' }],
      }),
    );
  }

  async getById(id: number) {
    const propertyCategory = await this.db.property_categories.findUnique({
      where: { id },
      include: { languages: true },
    });
    if (!propertyCategory) {
      throw new NotFoundException('Property category not found');
    }
    return successRes(propertyCategory);
  }

  async update(id: number, dto: UpdatePropertyCategoryDto) {
    const { language_id, title, description, is_mutually_exclusive, position } =
      dto;

    const propertyCategory = await this.db.property_categories.findUnique({
      where: { id },
    });
    if (!propertyCategory) {
      throw new NotFoundException('Property category not found');
    }

    if (language_id) {
      const language = await this.db.languages.findUnique({
        where: { id: language_id },
      });
      if (!language) {
        throw new NotFoundException('Language not found');
      }
    }

    if (title || language_id) {
      const exist = await this.db.property_categories.findFirst({
        where: {
          language_id: language_id ?? propertyCategory.language_id,
          title: title ?? propertyCategory.title,
          id: { not: id },
        },
      });
      if (exist) {
        throw new ConflictException(
          'Property category with this title already exists in this language',
        );
      }
    }

    return successRes(
      await this.db.property_categories.update({
        where: { id },
        data: {
          language_id,
          title,
          description,
          is_mutually_exclusive,
          position,
        },
      }),
    );
  }

  async delete(id: number) {
    await this.getById(id);

    const isUsed = await this.db.properties.findFirst({
      where: { category_id: id },
    });
    if (isUsed) {
      throw new BadRequestException('Property category is being used');
    }

    await this.db.property_categories.delete({ where: { id } });

    return successRes(
      { message: 'Property category deleted successfully' },
      204,
    );
  }
}
