import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../config/database/prisma.service';
import { successRes } from '../../core/helper/success-response';
import { CreatePronunciationCategoryDto } from './dto/create-pronunciation-category.dto';
import { UpdatePronunciationCategoryDto } from './dto/update-pronunciation-category.dto';

@Injectable()
export class PronunciationCategoryService {
  constructor(private readonly db: PrismaService) {}

  async create(dto: CreatePronunciationCategoryDto) {
    const { language_id, title, description, position } = dto;

    const language = await this.db.languages.findUnique({
      where: { id: language_id },
    });
    if (!language) {
      throw new NotFoundException('Language not found');
    }

    const exist = await this.db.pronuncation_categoies.findFirst({
      where: { language_id, title },
    });
    if (exist) {
      throw new ConflictException(
        'Pronunciation category with this title is already exists in this language',
      );
    }

    return successRes(
      await this.db.pronuncation_categoies.create({
        data: { language_id, title, description, position },
      }),
      201,
    );
  }

  async getAll(language_id?: number) {
    return successRes(
      await this.db.pronuncation_categoies.findMany({
        where: language_id ? { language_id } : {},
        orderBy: [{ language_id: 'asc' }, { position: 'asc' }],
      }),
    );
  }

  async getById(id: number) {
    const category = await this.db.pronuncation_categoies.findUnique({
      where: { id },
      include: { languages: true },
    });
    if (!category) {
      throw new NotFoundException('Pronunciation category not found');
    }
    return successRes(category);
  }

  async update(id: number, dto: UpdatePronunciationCategoryDto) {
    const { language_id, title, description, position } = dto;

    const category = await this.db.pronuncation_categoies.findUnique({
      where: { id },
    });
    if (!category) {
      throw new NotFoundException('Pronunciation category not found');
    }

    if (language_id) {
      const language = await this.db.languages.findUnique({
        where: { id: language_id },
      });
      if (!language) {
        throw new NotFoundException('Language not found');
      }

      if (language_id !== category.language_id) {
        const pronunciations = await this.db.pronunciations.count({
          where: { category_id: id },
        });
        if (pronunciations) {
          throw new BadRequestException(
            'Language cannot be changed while category has pronunciations',
          );
        }
      }
    }

    if (title || language_id) {
      const exist = await this.db.pronuncation_categoies.findFirst({
        where: {
          language_id: language_id ?? category.language_id,
          title: title ?? category.title,
          id: { not: id },
        },
      });
      if (exist) {
        throw new ConflictException(
          'Pronunciation category with this title already exists in this language',
        );
      }
    }

    const updated = await this.db.pronuncation_categoies.update({
      where: { id },
      data: { language_id, title, description, position },
    });

    return successRes(updated);
  }

  async delete(id: number) {
    await this.getById(id);
    await this.getById(id);

    const pronunciations = await this.db.pronunciations.count({
      where: { category_id: id },
    });
    if (pronunciations) {
      throw new BadRequestException('Pronunciation category is being used');
    }

    await this.db.pronuncation_categoies.delete({ where: { id } });

    return successRes(
      { message: 'Pronunciation category deleted successfully' },
      204,
    );
  }
}
